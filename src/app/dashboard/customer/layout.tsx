import type { ReactNode } from 'react';
import { RequireAuth } from '@/components/Guards';
import { DashboardLayout } from '@/layouts/DashboardLayout';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth role="customer">
      <DashboardLayout>{children}</DashboardLayout>
    </RequireAuth>
  );
}
