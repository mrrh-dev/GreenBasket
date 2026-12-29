'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { api, errorMessage } from '../lib/api';
import type { Cart } from '../types';
import { useAuth } from './auth';

interface CartState {
  cart: Cart | null;
  error: string | null;
  count: number;
  refresh: () => Promise<void>;
  add: (productId: string) => Promise<void>;
  setQuantity: (productId: string, quantity: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
}

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isCustomer = user?.role === 'customer';

  const refresh = async () => {
    try {
      setCart(await api<Cart>('/cart'));
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  useEffect(() => {
    if (isCustomer) void refresh();
    else setCart(null);
  }, [user?._id, isCustomer]);

  const update = async (request: Promise<Cart>, success?: string) => {
    try {
      setCart(await request);
      if (success) toast.success(success);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const add = async (productId: string) => {
    if (!user) {
      toast('Log in to start your basket');
      const from =
        typeof window === 'undefined'
          ? pathname
          : window.location.pathname + window.location.search;
      router.push(`/login?from=${encodeURIComponent(from)}`);
      return;
    }
    if (!isCustomer) {
      toast.error('Only customer accounts can shop');
      return;
    }
    await update(
      api<Cart>('/cart', { method: 'POST', body: { productId } }),
      'Added to cart',
    );
  };

  const setQuantity = (productId: string, quantity: number) =>
    update(
      api<Cart>(`/cart/${productId}`, { method: 'PATCH', body: { quantity } }),
    );

  const remove = (productId: string) =>
    update(
      api<Cart>(`/cart/${productId}`, { method: 'DELETE' }),
      'Removed from cart',
    );

  return (
    <CartContext.Provider
      value={{
        cart,
        error,
        count: cart?.summary.quantity ?? 0,
        refresh,
        add,
        setQuantity,
        remove,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider');
  return cart;
}
