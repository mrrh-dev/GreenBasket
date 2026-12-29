'use client';

import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Field, SubmitButton } from '../components/ui';
import { useAuth } from '../context/auth';
import { api, errorMessage } from '../lib/api';

export default function Profile() {
  const { user, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget));
      await api('/me', { method: 'PATCH', body });
      await refresh();
      toast.success('Profile saved');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl space-y-5">
      <h1 className="heading">My profile</h1>
      <form onSubmit={submit} className="card space-y-4 p-6">
        <p className="text-sm text-muted">{user.email}</p>
        <Field
          label="Name"
          name="name"
          defaultValue={user.name}
          minLength={2}
          required
        />
        <Field
          label="Photo URL"
          name="photoURL"
          type="url"
          defaultValue={user.photoURL}
        />
        <Field label="Phone" name="phone" defaultValue={user.phone} />
        <Field label="Address" name="address" defaultValue={user.address} />
        <SubmitButton busy={busy}>Save changes</SubmitButton>
      </form>
    </div>
  );
}
