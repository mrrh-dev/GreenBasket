'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AiAssistant } from '../components/AiAssistant';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';

export function PublicLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      {/* Backdrop shared by the navbar and hero, so they read as a single panel. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10"
        aria-hidden
      >
        <div className="absolute -left-28 -top-44 size-96 rounded-full bg-mint" />
        {pathname === '/' && (
          <div className="absolute -right-56 top-80 size-[34rem] rounded-full bg-mint" />
        )}
      </div>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AiAssistant />
    </div>
  );
}
