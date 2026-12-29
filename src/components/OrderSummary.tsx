'use client';

import type { ReactNode } from 'react';
import { taka } from '../lib/format';
import type { Cart } from '../types';

export function OrderSummary({
  summary,
  children,
}: {
  summary: Cart['summary'];
  children?: ReactNode;
}) {
  const rows: [string, string][] = [
    ['Total quantity', String(summary.quantity)],
    ['Subtotal', taka(summary.subtotal)],
    ['Discount', `- ${taka(summary.discount)}`],
    ['Delivery charge', taka(summary.deliveryCharge)],
  ];

  return (
    <aside className="card space-y-3 p-5">
      <h2 className="font-semibold">Summary</h2>
      <dl className="space-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between">
            <dt className="text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-mint pt-3 text-lg font-semibold">
          <dt>Total</dt>
          <dd className="text-brand">{taka(summary.total)}</dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
