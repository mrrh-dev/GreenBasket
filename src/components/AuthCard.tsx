'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { authClient } from '../lib/auth-client';
import { errorMessage } from '../lib/api';
import type { Role } from '../types';
import { Spinner } from './ui';
import { TiltCard } from './TiltCard';

export function AuthCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md px-5 py-10">
      <TiltCard
        strength={2}
        className="card space-y-4 p-7 shadow-xl shadow-brand/10"
      >
        <h1 className="heading text-center">{title}</h1>
        {children}
      </TiltCard>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.58-5.17 3.58-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.63H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.37l4.01-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.63l4.01 3.09C6.22 6.88 8.87 4.77 12 4.77Z"
      />
    </svg>
  );
}

/** BetterAuth redirects back here after Google; GuestOnly then forwards to `from` or the dashboard. */
function callbackPath(from?: string | null) {
  const safe =
    from && from.startsWith('/') && !from.startsWith('//') ? from : null;
  return safe ? `/login?from=${encodeURIComponent(safe)}` : '/login';
}

export function GoogleButton({
  role,
  from,
}: {
  role?: Role;
  from?: string | null;
}) {
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    setBusy(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: callbackPath(from),
        newUserCallbackURL: callbackPath(from),
        ...(role && { additionalData: { role } }),
      });
      if (error) {
        toast.error(error.message ?? 'Google sign-in failed');
        setBusy(false);
      }
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={signIn}
        disabled={busy}
        className="btn btn-soft justify-center"
      >
        {busy ? <Spinner /> : <GoogleIcon />}
        Continue with Google
      </button>
    </div>
  );
}
