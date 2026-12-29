'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

const RESULTS = {
  success: ['Payment received', 'Your order is on its way to the store.'],
  fail: ['Payment not completed', 'Check My orders before trying again.'],
  cancel: [
    'Payment cancelled',
    'Your cart is still saved, so you can check out again.',
  ],
};

export function PaymentResult() {
  const { result } = useParams();
  const key = result === 'success' || result === 'cancel' ? result : 'fail';
  const [title, text] = RESULTS[key];
  const Icon = key === 'success' ? CheckCircle2 : XCircle;

  return (
    <div className="container-page grid min-h-[55vh] place-content-center justify-items-center gap-4 text-center">
      <motion.div
        initial={{ scale: 0, rotateY: 180 }}
        animate={{ scale: 1, rotateY: 0 }}
      >
        <Icon
          className={`size-20 ${key === 'success' ? 'text-brand' : 'text-deal'}`}
        />
      </motion.div>
      <h1 className="heading">{title}</h1>
      <p className="text-muted">{text}</p>
      <div className="flex gap-3">
        <Link className="btn btn-primary" href="/dashboard/customer/orders">
          View my orders
        </Link>
        <Link className="btn btn-soft" href="/">
          Go home
        </Link>
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="container-page grid min-h-[55vh] place-content-center justify-items-center gap-4 text-center">
      <motion.p
        className="text-8xl font-bold text-brand"
        animate={{ rotateY: [0, 360] }}
        transition={{ duration: 1.2 }}
      >
        404
      </motion.p>
      <h1 className="heading">This aisle does not exist</h1>
      <p className="text-muted">The page you asked for could not be found.</p>
      <Link className="btn btn-primary" href="/">
        Go home
      </Link>
    </div>
  );
}
