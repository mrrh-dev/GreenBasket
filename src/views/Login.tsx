'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { AuthCard, GoogleButton } from '../components/AuthCard';
import { Field, SubmitButton } from '../components/ui';
import { authClient } from '../lib/auth-client';
import { clearToken, errorMessage } from '../lib/api';

export default function Login() {
  const params = useSearchParams();
  const from = params.get('from');
  const registerHref = from
    ? `/register?from=${encodeURIComponent(from)}`
    : '/register';
  const [busy, setBusy] = useState(false);

  // On success the GuestOnly guard redirects to the intended page or dashboard.
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const { error } = await authClient.signIn.email({
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
      });
      if (error) {
        toast.error(error.message ?? 'Wrong email or password');
        setBusy(false);
        return;
      }
      clearToken();
      toast.success('Welcome back');
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Log in">
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <Link
          href="/forgot-password"
          className="block text-right text-sm text-brand underline"
        >
          Forgot password?
        </Link>
        <SubmitButton busy={busy}>Log in</SubmitButton>
      </form>
      <GoogleButton from={from} />
      <p className="text-center text-sm">
        New here?{' '}
        <Link
          href={registerHref}
          className="font-semibold text-brand underline"
        >
          Register
        </Link>
      </p>
    </AuthCard>
  );
}
