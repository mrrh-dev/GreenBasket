import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware, getOAuthState } from 'better-auth/api';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { nextCookies } from 'better-auth/next-js';
import { jwt } from 'better-auth/plugins';
import { MongoClient, ObjectId } from 'mongodb';
import nodemailer from 'nodemailer';

const baseURL = (process.env.BETTER_AUTH_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

const mongodbUri = process.env.MONGODB_URI;
if (!mongodbUri) {
  throw new Error('MONGODB_URI is missing. Add it to client/.env');
}
if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error('BETTER_AUTH_SECRET is missing. Add it to client/.env');
}

const client = new MongoClient(mongodbUri);
// Connect eagerly so a failed cold start doesn't leave a permanently closed client cached.
await client.connect();

const db = client.db(process.env.MONGODB_DB ?? 'greenbasket');
const users = db.collection('user');

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
const PASSWORD_MESSAGE =
  'Password needs at least 6 characters, one uppercase and one lowercase letter';
const SELF_SERVICE_ROLES = ['customer', 'manager'];

/** Public sign-up can only ever produce a customer or a store manager. Admins are seeded. */
const safeRole = (role: unknown) =>
  SELF_SERVICE_ROLES.includes(role as string) ? (role as string) : 'customer';

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;

function mailTransport() {
  if (transport) return transport;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    throw new Error('Password reset email is not configured (SMTP_HOST, SMTP_USER, SMTP_PASS)');
  }
  const port = Number(process.env.SMTP_PORT ?? 587);
  transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transport;
}

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: false,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 30 * 60,
    async sendResetPassword({ user, url }) {
      const link = url.startsWith('http') ? url : `${baseURL}${url}`;
      await mailTransport().sendMail({
        from: `GreenBasket <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: 'Reset your GreenBasket password',
        text: `Open this link within 30 minutes to choose a new password:\n\n${link}\n\nIf you did not ask for this, ignore this email.`,
      });
    },
  },

  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},

  user: {
    additionalFields: {
      role: { type: 'string', defaultValue: 'customer', input: true },
      isActive: { type: 'boolean', defaultValue: true, input: false },
      photoURL: { type: 'string', required: false, defaultValue: '', input: true },
      phone: { type: 'string', required: false, defaultValue: '', input: true },
      address: { type: 'string', required: false, defaultValue: '', input: true },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Email sign-up sends `role` in the body; Google sign-up sends it as OAuth additionalData.
          const oauth = await getOAuthState().catch(() => null);
          const requested =
            (oauth as { role?: string } | null)?.role ?? (user as { role?: string }).role;
          return { data: { ...user, role: safeRole(requested) } };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          // Deactivated accounts cannot sign in or refresh an existing session.
          const id = String(session.userId);
          if (!/^[a-f\d]{24}$/i.test(id)) return;
          const user = await users.findOne(
            { _id: new ObjectId(id) },
            { projection: { isActive: 1 } },
          );
          if (user?.isActive === false) {
            throw new APIError('FORBIDDEN', {
              message: 'This account has been deactivated',
            });
          }
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/sign-up/email') {
        const password = (ctx.body as { password?: string } | undefined)?.password ?? '';
        if (!PASSWORD_RULE.test(password)) {
          throw new APIError('BAD_REQUEST', { message: PASSWORD_MESSAGE });
        }
      }
      if (ctx.path === '/reset-password') {
        const password = (ctx.body as { newPassword?: string } | undefined)?.newPassword ?? '';
        if (!PASSWORD_RULE.test(password)) {
          throw new APIError('BAD_REQUEST', { message: PASSWORD_MESSAGE });
        }
      }
      // Profile edits go through the Express API so role and active status cannot be changed here.
      if (ctx.path === '/update-user') {
        throw new APIError('FORBIDDEN', {
          message: 'Use the profile page to update your account',
        });
      }
    }),
  },

  rateLimit: {
    enabled: true,
    window: 60,
    max: 120,
    customRules: {
      '/sign-in/email': { window: 15 * 60, max: 20 },
      '/sign-up/email': { window: 15 * 60, max: 20 },
      '/sign-in/social': { window: 15 * 60, max: 30 },
      '/request-password-reset': { window: 15 * 60, max: 10 },
      '/reset-password': { window: 15 * 60, max: 20 },
    },
  },

  plugins: [
    jwt({
      jwt: {
        expirationTime: '15m',
        // Keep tokens small. The role is never trusted from the token; Express reads it from the database.
        definePayload: ({ user }) => ({ email: user.email }),
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
