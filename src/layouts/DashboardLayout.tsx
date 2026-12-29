'use client';

import {
  BarChart3,
  Boxes,
  CreditCard,
  LayoutGrid,
  Package,
  PlusCircle,
  ShoppingBag,
  Store,
  Tags,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AiAssistant } from '../components/AiAssistant';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/auth';
import type { Role } from '../types';

const MENUS: Record<Role, [path: string, label: string, icon: LucideIcon][]> = {
  admin: [
    ['', 'Overview', BarChart3],
    ['managers', 'Store managers', Users],
    ['customers', 'Customers', Users],
    ['stores', 'Stores', Store],
    ['categories', 'Categories', Tags],
    ['products', 'Products', Boxes],
    ['orders', 'Orders', Package],
    ['transactions', 'Transactions', CreditCard],
    ['profile', 'Profile', User],
  ],
  manager: [
    ['', 'Overview', BarChart3],
    ['products', 'My store', LayoutGrid],
    ['products/new', 'Add product', PlusCircle],
    ['orders', 'Orders', Package],
    ['profile', 'Profile', User],
  ],
  customer: [
    ['', 'Overview', BarChart3],
    ['cart', 'My cart', ShoppingBag],
    ['orders', 'My orders', Package],
    ['profile', 'Profile', User],
  ],
};

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  if (!user) return null;
  const base = `/dashboard/${user.role}`;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex w-full flex-col gap-6 px-4 pb-24 lg:flex-row lg:px-8">
        <aside className="card h-fit shrink-0 p-3 lg:w-60">
          <div className="hidden border-b border-mint px-3 pb-3 lg:block">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="text-xs capitalize text-muted">{user.role}</p>
          </div>
          <nav className="flex gap-1 overflow-x-auto lg:mt-2 lg:flex-col">
            {MENUS[user.role].map(([path, label, Icon]) => {
              const href = `${base}${path && `/${path}`}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={path}
                  href={href}
                  className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                    isActive ? 'bg-brand text-white' : 'hover:bg-mint/50'
                  }`}
                >
                  <Icon className="size-4" /> {label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
      {user.role === 'customer' && <AiAssistant />}
    </div>
  );
}
