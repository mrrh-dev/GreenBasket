'use client';

import Link from 'next/link';

export const Logo = () => (
  <Link
    href="/"
    className="flex items-center gap-2 text-xl font-semibold text-ink"
  >
    <img src="/favicon.svg" alt="" className="size-9" />
    <span>
      GreenBasket<span className="text-brand">.</span>
    </span>
  </Link>
);
