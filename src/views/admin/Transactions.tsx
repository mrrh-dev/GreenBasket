'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PagedTable, type Column } from '../../components/PagedTable';
import { Badge } from '../../components/ui';
import { date, taka } from '../../lib/format';
import type { Transaction } from '../../types';

const columns: Column<Transaction>[] = [
  {
    header: 'Transaction ID',
    cell: (t) => <code className="text-xs">{t.tranId}</code>,
  },
  {
    header: 'Order number',
    cell: (t) => t.orders.map((o) => o.orderNumber).join(', '),
  },
  { header: 'Customer', cell: (t) => t.customer?.name },
  { header: 'Amount', cell: (t) => taka(t.amount) },
  { header: 'Method', cell: (t) => t.method },
  { header: 'Payment status', cell: (t) => <Badge text={t.status} /> },
  {
    header: 'Gateway',
    cell: (t) => (t.method === 'COD' ? 'Cash' : t.gatewayStatus),
  },
  { header: 'Time', cell: (t) => date(t.paidAt ?? t.createdAt) },
];

export default function Transactions() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get('status') ?? '';

  const setStatus = (value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set('status', value);
    else next.delete('status');
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="heading">Transactions</h1>
        <select
          className="input w-48"
          aria-label="Filter by payment status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All payments</option>
          <option>Paid</option>
          <option>Unpaid</option>
        </select>
      </div>
      <PagedTable
        path={
          status
            ? `/admin/transactions?status=${status}`
            : '/admin/transactions'
        }
        columns={columns}
        empty="No payment transactions are available"
      />
    </div>
  );
}
