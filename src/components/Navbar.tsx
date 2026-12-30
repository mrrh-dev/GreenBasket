'use client';

import { LogOut, Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/auth';
import { useCart } from '../context/cart';
import { errorMessage } from '../lib/api';
import { Logo } from './Logo';

export function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const pathname = usePathname();
  // Menus remember where they were opened, so navigating closes them.
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const [profileAt, setProfileAt] = useState<string | null>(null);
  const menuOpen = menuAt === pathname;
  const profileOpen = profileAt === pathname;
  // Stay in normal flow while the hero is on screen, then pin once it scrolls past.
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const update = () => {
      const hero = document.querySelector('[data-hero]');
      setStuck(
        hero ? hero.getBoundingClientRect().bottom <= 0 : window.scrollY > 0,
      );
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);

  const links = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop' },
    ...(user
      ? [{ to: `/dashboard/${user.role}`, label: 'Dashboard' }]
      : [
          { to: '/login', label: 'Login' },
          { to: '/register', label: 'Register' },
        ]),
  ];

  const signOut = async () => {
    try {
      await logout();
      toast.success('Logged out');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const navLinks = links.map((link) => {
    const isActive =
      link.to === '/'
        ? pathname === '/'
        : pathname === link.to || pathname.startsWith(`${link.to}/`);
    return (
      <Link
        key={link.to}
        href={link.to}
        className={`border-b-2 py-1 text-sm transition-colors hover:text-brand ${
          isActive ? 'border-brand text-brand' : 'border-transparent'
        }`}
      >
        {link.label}
      </Link>
    );
  });

  return (
    <header
      className={
        stuck
          ? 'sticky top-0 z-40 border-b border-mint/60 bg-paper/85 shadow-[0_8px_24px_-18px_rgba(18,38,26,0.45)] backdrop-blur-md'
          : 'relative z-30'
      }
    >
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-10 md:flex">{navLinks}</nav>

        <div className="flex items-center gap-3">
          <Link
            href={user ? '/dashboard/customer/cart' : '/login'}
            className="relative p-2 hover:text-brand"
            aria-label={`Cart, ${count} items`}
          >
            <ShoppingBag className="size-6" />
            <motion.span
              key={count}
              initial={{ scale: 1.6 }}
              animate={{ scale: 1 }}
              className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-content-center rounded-full bg-brand px-1 text-[11px] text-white"
            >
              {count}
            </motion.span>
          </Link>

          {user && (
            <div className="relative">
              <button
                className="grid size-10 place-content-center overflow-hidden rounded-full bg-mint"
                onClick={() => setProfileAt(profileOpen ? null : pathname)}
                aria-expanded={profileOpen}
                aria-label="Account menu"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    className="size-10 object-cover"
                  />
                ) : (
                  <UserIcon className="size-5 text-brand" />
                )}
              </button>
              {profileOpen && (
                <div className="card absolute right-0 mt-2 w-56 p-2 shadow-xl">
                  <p className="truncate px-3 pt-2 text-sm font-semibold">
                    {user.name}
                  </p>
                  <p className="truncate px-3 pb-2 text-xs text-muted">
                    {user.email}
                  </p>
                  <Link
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-paper"
                    href={`/dashboard/${user.role}/profile`}
                  >
                    My profile
                  </Link>
                  <button
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-deal hover:bg-red-50"
                    onClick={signOut}
                  >
                    <LogOut className="size-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            className="p-2 md:hidden"
            onClick={() => setMenuAt(menuOpen ? null : pathname)}
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="card absolute inset-x-4 flex flex-col items-start gap-3 p-5 shadow-xl md:hidden"
          >
            {navLinks}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
