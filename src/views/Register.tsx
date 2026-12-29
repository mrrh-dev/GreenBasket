'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { AuthCard, GoogleButton } from '../components/AuthCard';
import { Field, SubmitButton } from '../components/ui';
import { authClient } from '../lib/auth-client';
import { clearToken, errorMessage } from '../lib/api';
import { passwordError } from '../lib/validation';

type SignupRole = 'customer' | 'manager';

export default function Register() {
  const router = useRouter();
  const params = useSearchParams();
  const from = params.get('from');
  const loginHref = from ? `/login?from=${encodeURIComponent(from)}` : '/login';
  const [role, setRole] = useState<SignupRole>('customer');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const invalid = password ? passwordError(password) : undefined;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (passwordError(password)) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const { error } = await authClient.signUp.email({
        name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        password,
        photoURL: String(form.get('photoURL') ?? ''),
        role,
      });
      if (error) {
        toast.error(error.message ?? 'Could not create your account');
        setBusy(false);
        return;
      }
      clearToken();
      toast.success('Account created. Please log in');
      router.push(loginHref);
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Create your account">
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="Name"
          name="name"
          minLength={2}
          autoComplete="name"
          required
        />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <Field label="Photo URL (optional)" name="photoURL" type="url" />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={invalid}
          required
        />
        <label className="block text-sm font-medium">
          I am a
          <select
            className="input mt-1 font-normal"
            value={role}
            onChange={(e) => setRole(e.target.value as SignupRole)}
          >
            <option value="customer">Normal user</option>
            <option value="manager">Store manager</option>
          </select>
        </label>
        <SubmitButton busy={busy}>Register</SubmitButton>
      </form>
      <GoogleButton role={role} from={from} />
      <p className="text-center text-sm">
        Already registered?{' '}
        <Link href={loginHref} className="font-semibold text-brand underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
