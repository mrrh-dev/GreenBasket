'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { authClient } from '../lib/auth-client';
import { clearToken, setTokenEnabled } from '../lib/api';
import type { Role, User } from '../types';

interface Auth {
  user: User | null;
  loading: boolean;
  loggingOut: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);

const ROLES: Role[] = ['customer', 'manager', 'admin'];

interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  photoURL?: string | null;
  phone?: string | null;
  address?: string | null;
  role?: string | null;
  isActive?: boolean | null;
}

function toUser(user: SessionUser): User {
  return {
    _id: user.id,
    name: user.name,
    email: user.email,
    photoURL: user.photoURL || user.image || '',
    phone: user.phone ?? '',
    address: user.address ?? '',
    role: ROLES.includes(user.role as Role) ? (user.role as Role) : 'customer',
    isActive: user.isActive !== false,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [loggingOut, setLoggingOut] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const user = session?.user ? toUser(session.user) : null;
  const userId = session?.user?.id ?? null;

  // Sync the JWT cache as soon as the session changes so child effects (like the cart
  // fetch) can already attach a fresh token in the same render pass.
  const syncedUserId = useRef<string | null | undefined>(undefined);
  if (syncedUserId.current !== userId) {
    syncedUserId.current = userId;
    clearToken();
    setTokenEnabled(userId !== null);
  }

  useEffect(() => {
    if (loggingOut && pathname === '/') setLoggingOut(false);
  }, [loggingOut, pathname]);

  const refresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const logout = async () => {
    const { error } = await authClient.signOut();
    if (error)
      throw new Error(error.message ?? 'Could not log out. Please try again');
    clearToken();
    setLoggingOut(true);
    router.replace('/');
  };

  return (
    <AuthContext.Provider
      value={{ user, loading: isPending, loggingOut, refresh, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
