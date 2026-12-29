'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AuthProvider } from '@/context/auth';
import { CartProvider } from '@/context/cart';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <CartProvider>
            {children}
            <Toaster position="top-center" />
          </CartProvider>
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
