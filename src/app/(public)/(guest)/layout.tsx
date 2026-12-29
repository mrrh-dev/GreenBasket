import type { ReactNode } from 'react';
import { GuestOnly } from '@/components/Guards';

export default function Layout({ children }: { children: ReactNode }) {
  return <GuestOnly>{children}</GuestOnly>;
}
