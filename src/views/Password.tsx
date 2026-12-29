'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { AuthCard } from '../components/AuthCard';
import { Field, SubmitButton } from '../components/ui';
import { authClient } from '../lib/auth-client';
import { errorMessage } from '../lib/api';
import { passwordError } from '../lib/validation';

export function ForgotPassword() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const { error } = await authClient.requestPasswordReset({
        email: String(form.get('email') ?? ''),
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        toast.error(error.message ?? 'Could not send the reset email');
        return;
      }
      // Same answer either way, so this cannot be used to discover accounts.
      setMessage('If that email has an account, a reset link is on its way');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Forgot password">
      {message ? (
        <p className="text-center">{message}</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email" name="email" type="email" required />
          <SubmitButton busy={busy}>Send reset link</SubmitButton>
        </form>
      )}
      <Link
        href="/login"
        className="block text-center text-sm text-brand underline"
      >
        Back to log in
      </Link>
    </AuthCard>
  );
}

export function ResetPassword() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get('token');
  const linkError = params.get('error');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (passwordError(password) || !token) return;
    setBusy(true);
    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (error) {
        toast.error(
          error.message ?? 'This reset link is invalid or has expired',
        );
        setBusy(false);
        return;
      }
      toast.success('Password updated');
      router.push('/login');
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Choose a new password">
      {!token || linkError ? (
        <div className="space-y-4 text-center">
          <p>This reset link is invalid or has expired.</p>
          <Link
            href="/forgot-password"
            className="block text-sm text-brand underline"
          >
            Request a new link
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field
            label="New password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={password ? passwordError(password) : undefined}
            required
          />
          <SubmitButton busy={busy}>Save password</SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
