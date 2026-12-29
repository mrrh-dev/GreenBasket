'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import Link from 'next/link';
import { OrderSummary } from '../../components/OrderSummary';
import { EmptyState, ErrorState, SkeletonGrid } from '../../components/ui';
import { useCart } from '../../context/cart';
import { taka } from '../../lib/format';

export default function CartPage() {
  const { cart, error, refresh, setQuantity, remove } = useCart();
  const [busy, setBusy] = useState(false);

  // One change at a time, so quick clicks cannot arrive out of order.
  const run = async (change: Promise<void>) => {
    setBusy(true);
    await change;
    setBusy(false);
  };

  if (error && !cart) return <ErrorState message={error} retry={refresh} />;
  if (!cart) return <SkeletonGrid count={4} className="h-24" />;

  return (
    <div className="space-y-6">
      <h1 className="heading">My cart</h1>
      {cart.items.length === 0 ? (
        <EmptyState title="Your cart is empty">
          <Link href="/shop" className="btn btn-primary">
            Shop now
          </Link>
        </EmptyState>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
          <ul className="space-y-3">
            <AnimatePresence>
              {cart.items.map((item) => (
                <motion.li
                  key={item.productId}
                  layout
                  exit={{ opacity: 0, x: -40 }}
                  className="card flex flex-wrap items-center gap-4 p-4"
                >
                  <img
                    src={item.image}
                    alt=""
                    className="size-20 rounded-xl object-cover"
                  />
                  <div className="min-w-40 flex-1">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-muted">{item.storeName}</p>
                    <p className="text-sm">
                      {taka(item.finalPrice)} / {item.unit}
                    </p>
                    {item.quantity > item.stock && (
                      <p className="text-xs text-deal">
                        Only {item.stock} left
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      className="btn btn-soft size-9 p-0"
                      disabled={busy || item.quantity <= 1}
                      onClick={() =>
                        run(setQuantity(item.productId, item.quantity - 1))
                      }
                      aria-label={`Decrease ${item.name}`}
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="w-6 text-center font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      className="btn btn-soft size-9 p-0"
                      disabled={busy || item.quantity >= item.stock}
                      onClick={() =>
                        run(setQuantity(item.productId, item.quantity + 1))
                      }
                      aria-label={`Increase ${item.name}`}
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                  <p className="w-24 text-right font-semibold text-brand">
                    {taka(item.finalPrice * item.quantity)}
                  </p>
                  <button
                    className="btn btn-danger btn-sm"
                    disabled={busy}
                    onClick={() => run(remove(item.productId))}
                  >
                    <Trash2 className="size-4" /> Remove
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <OrderSummary summary={cart.summary}>
            <Link
              href="/dashboard/customer/checkout"
              className="btn btn-primary w-full"
            >
              Proceed to checkout
            </Link>
          </OrderSummary>
        </div>
      )}
    </div>
  );
}
