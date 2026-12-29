'use client';

import { motion } from 'motion/react';
import { BarCard } from '../components/Charts';
import { Table } from '../components/PagedTable';
import { Async, Badge, EmptyState, SkeletonGrid } from '../components/ui';
import { useAuth } from '../context/auth';
import { useFetch } from '../hooks/useFetch';
import { date, taka } from '../lib/format';
import type { Order, Point, Role } from '../types';

interface Stats {
  [key: string]: unknown;
  ordersByStatus: Point[];
  dailyRevenue?: Point[];
  recentOrders?: Order[];
}

const CARDS: Record<Role, [key: string, label: string, money?: boolean][]> = {
  admin: [
    ['totalCustomers', 'Customers'],
    ['totalManagers', 'Store managers'],
    ['totalStores', 'Stores'],
    ['totalProducts', 'Products'],
    ['totalOrders', 'Total orders'],
    ['pendingOrders', 'Pending orders'],
    ['deliveredOrders', 'Delivered orders'],
    ['revenue', 'Total revenue', true],
  ],
  manager: [
    ['totalProducts', 'Products'],
    ['availableProducts', 'Available'],
    ['lowStockProducts', 'Low stock'],
    ['outOfStockProducts', 'Out of stock'],
    ['totalOrders', 'Total orders'],
    ['pendingOrders', 'Pending orders'],
    ['deliveredOrders', 'Completed orders'],
    ['revenue', 'Total sales', true],
  ],
  customer: [
    ['totalOrders', 'Total orders'],
    ['pendingOrders', 'Pending orders'],
    ['completedOrders', 'Completed orders'],
    ['cancelledOrders', 'Cancelled orders'],
  ],
};

const ENDPOINTS: Record<Role, string> = {
  admin: '/admin/stats',
  manager: '/manager/stats',
  customer: '/customer/stats',
};

export default function Overview() {
  const role = useAuth().user?.role ?? 'customer';
  const state = useFetch<Stats>(ENDPOINTS[role]);

  return (
    <div className="space-y-6">
      <h1 className="heading">Overview</h1>
      <Async state={state} skeleton={<SkeletonGrid className="h-28" />}>
        {(stats) => (
          <>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              {CARDS[role].map(([key, label, money], i) => (
                <motion.div
                  key={key}
                  className="card p-5"
                  initial={{ opacity: 0, rotateX: -30 }}
                  animate={{ opacity: 1, rotateX: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <p className="text-sm text-muted">{label}</p>
                  <p className="mt-1 text-2xl font-semibold text-brand sm:text-3xl">
                    {money ? taka(Number(stats[key])) : String(stats[key])}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <BarCard title="Orders by status" data={stats.ordersByStatus} />
              {stats.dailyRevenue && (
                <BarCard
                  title="Paid sales, last 14 days"
                  data={stats.dailyRevenue}
                  format={taka}
                />
              )}
            </div>

            {stats.recentOrders && (
              <section className="space-y-3">
                <h2 className="text-lg font-semibold">Recent orders</h2>
                {stats.recentOrders.length ? (
                  <Table
                    rows={stats.recentOrders}
                    reload={state.reload}
                    columns={[
                      { header: 'Order', cell: (o) => o.orderNumber },
                      { header: 'Store', cell: (o) => o.store?.name },
                      { header: 'Date', cell: (o) => date(o.createdAt) },
                      { header: 'Total', cell: (o) => taka(o.total) },
                      {
                        header: 'Status',
                        cell: (o) => <Badge text={o.status} />,
                      },
                    ]}
                  />
                ) : (
                  <EmptyState title="You have not placed an order yet" />
                )}
              </section>
            )}
          </>
        )}
      </Async>
    </div>
  );
}
