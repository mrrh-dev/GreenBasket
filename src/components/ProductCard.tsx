'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '../context/cart';
import { discountPercent, taka } from '../lib/format';
import type { Product } from '../types';
import { TiltCard } from './TiltCard';
import { Spinner } from './ui';

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const [adding, setAdding] = useState(false);
  const onSale = product.finalPrice < product.price;

  const addToCart = async () => {
    setAdding(true);
    await add(product._id);
    setAdding(false);
  };

  return (
    <TiltCard className="card flex h-full flex-col p-3 transition-shadow hover:shadow-xl hover:shadow-brand/15">
      <div className="relative">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="aspect-[4/3] w-full rounded-xl bg-mint/40 object-cover"
        />
        {onSale && (
          <span className="absolute left-2 top-2 rounded-full bg-deal px-3 py-1 text-xs font-semibold text-white">
            {discountPercent(product.price, product.finalPrice)}% off
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1 pt-3">
        <h3 className="line-clamp-1 font-semibold">{product.name}</h3>
        <p className="line-clamp-1 text-xs text-muted">
          {product.category?.name ?? 'Grocery'} from {product.store?.name}
        </p>
        <p className="mt-1">
          <span className="text-lg font-semibold text-brand">
            {taka(product.finalPrice)}
          </span>
          {onSale && (
            <s className="ml-2 text-sm text-muted">{taka(product.price)}</s>
          )}
          <span className="ml-1 text-xs text-muted">/ {product.unit}</span>
        </p>
        <p className={`text-xs ${product.stock ? 'text-olive' : 'text-deal'}`}>
          {product.stock ? `In stock (${product.stock})` : 'Out of stock'}
        </p>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <Link
            className="btn btn-soft btn-sm"
            href={`/products/${product._id}`}
          >
            View details
          </Link>
          <button
            className="btn btn-primary btn-sm"
            disabled={!product.stock || adding}
            onClick={addToCart}
          >
            {adding && <Spinner />}
            Add to cart
          </button>
        </div>
      </div>
    </TiltCard>
  );
}
