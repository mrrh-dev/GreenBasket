'use client';

import toast from 'react-hot-toast';
import { PagedTable, type Column } from '../components/PagedTable';
import { Badge } from '../components/ui';
import { useAuth } from '../context/auth';
import { api, errorMessage } from '../lib/api';
import { date, taka } from '../lib/format';
import type { Order, OrderStatus, Role } from '../types';

// The server enforces the same rules; this only decides which choices to offer.
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Ready for Delivery', 'Cancelled'],
  'Ready for Delivery': ['Out for Delivery', 'Cancelled'],
  'Out for Delivery': ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

async function change(path: string, body: unknown, reload: () => void) {
  try {
    await api(path, { method: 'PATCH', body });
    toast.success('Order updated');
  } catch (error) {
    toast.error(errorMessage(error));
  }
  reload();
}

const base: Column<Order>[] = [
  {
    header: 'Order',
    cell: (o) => (
      <details>
        <summary className="whitespace-nowrap font-medium">
          {o.orderNumber}
        </summary>
        <ul className="mt-1 text-xs text-muted">
          {o.items.map((item, i) => (
            <li key={i}>
              {item.quantity} × {item.name} ({item.unit})
            </li>
          ))}
        </ul>
        <p className="mt-1 text-xs text-muted">
          {o.delivery.customerName}, {o.delivery.contactNumber},{' '}
          {o.delivery.deliveryAddress}
        </p>
      </details>
    ),
  },
];

const shared: Column<Order>[] = [
  { header: 'Date', cell: (o) => date(o.createdAt) },
  { header: 'Total', cell: (o) => taka(o.total) },
  {
    header: 'Payment',
    cell: (o) => (
      <div className="space-y-1">
        <Badge text={o.refunded ? 'Refunded' : o.paymentStatus} />
        <p className="text-xs text-muted">{o.paymentMethod}</p>
      </div>
    ),
  },
  { header: 'Status', cell: (o) => <Badge text={o.status} /> },
];

const VIEWS: Record<
  Role,
  { title: string; path: string; columns: Column<Order>[] }
> = {
  customer: {
    title: 'My orders',
    path: '/orders',
    columns: [
      ...base,
      { header: 'Store', cell: (o) => o.store?.name },
      ...shared,
      {
        header: 'Action',
        cell: (o, reload) =>
          (o.status === 'Pending' || o.status === 'Confirmed') && (
            <button
              className="btn btn-danger btn-sm"
              onClick={() => {
                const message =
                  o.paymentMethod === 'Stripe' && o.paymentStatus === 'Unpaid'
                    ? 'Cancel this unpaid checkout? All its orders will be cancelled.'
                    : `Cancel order ${o.orderNumber}?`;
                if (window.confirm(message))
                  void change(`/orders/${o._id}/cancel`, {}, reload);
              }}
            >
              Cancel order
            </button>
          ),
      },
    ],
  },
  manager: {
    title: 'Incoming orders',
    path: '/manager/orders',
    columns: [
      ...base,
      { header: 'Customer', cell: (o) => o.customer?.name },
      ...shared,
      {
        header: 'Update status',
        cell: (o, reload) =>
          NEXT[o.status].length > 0 && (
            <select
              className="input min-w-40"
              value=""
              aria-label={`Update ${o.orderNumber}`}
              onChange={(e) => {
                const status = e.target.value;
                if (
                  status !== 'Cancelled' ||
                  window.confirm('Cancel this order?')
                ) {
                  void change(
                    `/manager/orders/${o._id}/status`,
                    { status },
                    reload,
                  );
                }
              }}
            >
              <option value="" disabled>
                Move to…
              </option>
              {NEXT[o.status].map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          ),
      },
    ],
  },
  admin: {
    title: 'All orders',
    path: '/admin/orders',
    columns: [
      ...base,
      { header: 'Customer', cell: (o) => o.customer?.name },
      { header: 'Store', cell: (o) => o.store?.name },
      ...shared,
    ],
  },
};

export default function Orders() {
  const role = useAuth().user?.role ?? 'customer';
  const view = VIEWS[role];

  return (
    <div className="space-y-6">
      <h1 className="heading">{view.title}</h1>
      <PagedTable
        path={view.path}
        columns={view.columns}
        empty="No orders have been placed"
      />
    </div>
  );
}
