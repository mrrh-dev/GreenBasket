'use client';

import { Mail, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';

const SOCIALS = [
  {
    label: 'X',
    href: 'https://x.com',
    path: 'M18.2 2h3.3l-7.2 8.3L23 22h-6.8l-5-7-6 7H1.8l7.7-8.8L1 2h7l4.7 6.2L18.2 2Zm-1.2 18h1.8L7.1 3.9H5.1L17 20Z',
  },
  {
    label: 'Facebook',
    href: 'https://facebook.com',
    path: 'M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z',
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.3-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z',
  },
];

export const Footer = () => (
  <footer className="mt-24 rounded-t-[2.5rem] bg-ink text-mint">
    <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <p className="flex items-center gap-2 text-xl font-semibold text-white">
          <span className="rounded-full bg-paper p-1">
            <img src="/favicon.svg" alt="" className="size-7" />
          </span>
          GreenBasket.
        </p>
        <p className="mt-3 text-sm leading-7">
          Fresh groceries from nearby stores, brought to your door.
        </p>
      </div>
      <nav className="flex flex-col gap-2 text-sm">
        <p className="mb-1 font-semibold text-white">Explore</p>
        <Link href="/">Home</Link>
        <Link href="/shop">Shop</Link>
        <Link href="/shop?onSale=true">Special offers</Link>
        <Link href="/register">Sell as a store manager</Link>
      </nav>
      <div className="space-y-2 text-sm">
        <p className="mb-1 font-semibold text-white">Contact</p>
        <p className="flex gap-2">
          <MapPin className="size-4 shrink-0" /> Dhaka, Bangladesh
        </p>
        <p className="flex gap-2">
          <Phone className="size-4 shrink-0" /> 16234
        </p>
        <p className="flex gap-2">
          <Mail className="size-4 shrink-0" /> support@greenbasket.example
        </p>
      </div>
      <div>
        <p className="mb-3 font-semibold text-white">Follow us</p>
        <div className="flex gap-3">
          {SOCIALS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              aria-label={social.label}
              className="grid size-10 place-content-center rounded-full bg-white/10 transition hover:-translate-y-1 hover:bg-brand"
            >
              <svg viewBox="0 0 24 24" className="size-4 fill-white">
                <path d={social.path} />
              </svg>
            </a>
          ))}
        </div>
      </div>
    </div>
    <p className="border-t border-white/10 py-5 text-center text-xs">
      © {new Date().getFullYear()} GreenBasket. All rights reserved.
    </p>
  </footer>
);
