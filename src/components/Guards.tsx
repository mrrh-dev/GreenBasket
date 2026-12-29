'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAuth } from '../context/auth';
import type { Role } from '../types';
import { Redirect } from './Redirect';
import { PageLoader } from './ui';

export function RequireAuth({
  role,
  children,
}: {
  role?: Role;
  children: ReactNode;
}) {
  const { user, loading, loggingOut } = useAuth();
  const pathname = usePathname();

  if (loading || loggingOut) return <PageLoader />;
  if (!user) {
    const from =
      typeof window === 'undefined'
        ? pathname
        : window.location.pathname + window.location.search;
    return <Redirect to={`/login?from=${encodeURIComponent(from)}`} />;
  }
  if (role && user.role !== role)
    return <Redirect to={`/dashboard/${user.role}`} />;
  return <>{children}</>;
}

/** Keeps signed-in users off the login and register pages. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  usePathname();

  if (loading) return <PageLoader />;
  if (user) {
    const from =
      typeof window === 'undefined'
        ? null
        : new URLSearchParams(window.location.search).get('from');
    const safeFrom =
      from && from.startsWith('/') && !from.startsWith('//') ? from : null;
    return <Redirect to={safeFrom ?? `/dashboard/${user.role}`} />;
  }
  return <>{children}</>;
}
