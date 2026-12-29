'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { OrderSummary } from '../../components/OrderSummary';
import { Redirect } from '../../components/Redirect';
import {
  ErrorState,
  Field,
  PageLoader,
  SubmitButton,
} from '../../components/ui';
import { useAuth } from '../../context/auth';
import { useCart } from '../../context/cart';
import { api, errorMessage } from '../../lib/api';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, error, refresh } = useCart();
  const router = useRouter();
  const [delivery, setDelivery] = useState({
    customerName: user?.name ?? '',
    contactNumber: user?.phone ?? '',
    deliveryAddress: user?.address ?? '',
  });
  const [step, setStep] = useState<'address' | 'payment'>('address');
  const [method, setMethod] = useState<'COD' | 'Stripe'>('COD');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);

  if (error && !cart) return <ErrorState message={error} retry={refresh} />;
  if (!cart) return <PageLoader />;
  if (!cart.items.length && !placed)
    return <Redirect to="/dashboard/customer/cart" />;

  const field = (name: keyof typeof delivery) => ({
    value: delivery[name],
    onChange: (e: { target: { value: string } }) =>
      setDelivery({ ...delivery, [name]: e.target.value }),
    required: true,
  });

  const saveAddress = (event: FormEvent) => {
    event.preventDefault();
    setStep('payment');
  };

  const placeOrder = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await api<{ checkoutUrl: string | null }>('/orders', {
        method: 'POST',
        body: { ...delivery, paymentMethod: method },
      });
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      setPlaced(true);
      toast.success('Order placed');
      router.push('/dashboard/customer/orders');
      await refresh();
    } catch (e) {
      toast.error(errorMessage(e));
      setBusy(false);
      await refresh();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="heading">Checkout</h1>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
        {step === 'address' ? (
          <form onSubmit={saveAddress} className="card space-y-4 p-6">
            <h2 className="font-semibold">Delivery address</h2>
            <Field
              label="Customer name"
              minLength={2}
              {...field('customerName')}
            />
            <Field
              label="Contact number"
              type="tel"
              pattern="\+?[0-9 \-]{7,18}"
              {...field('contactNumber')}
            />
            <Field
              label="Delivery address"
              minLength={8}
              maxLength={300}
              {...field('deliveryAddress')}
            />
            <SubmitButton busy={false}>Continue to payment</SubmitButton>
          </form>
        ) : (
          <form onSubmit={placeOrder} className="card space-y-4 p-6">
            <h2 className="font-semibold">Payment</h2>
            <div className="rounded-xl bg-paper p-4 text-sm">
              <p className="font-medium">{delivery.customerName}</p>
              <p>{delivery.contactNumber}</p>
              <p>{delivery.deliveryAddress}</p>
              <button
                type="button"
                className="text-brand underline"
                onClick={() => setStep('address')}
              >
                Edit address
              </button>
            </div>
            {(
              [
                ['COD', 'Cash on delivery'],
                ['Stripe', 'Pay by card (Stripe)'],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className="card flex items-center gap-3 p-4 text-sm"
              >
                <input
                  type="radio"
                  className="accent-brand"
                  checked={method === value}
                  onChange={() => setMethod(value)}
                />
                {label}
              </label>
            ))}
            <SubmitButton busy={busy}>
              {method === 'COD' ? 'Place order' : 'Pay now'}
            </SubmitButton>
          </form>
        )}
        <OrderSummary summary={cart.summary} />
      </div>
    </div>
  );
}
