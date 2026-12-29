'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { TiltCard } from '../components/TiltCard';
import { Async, Spinner } from '../components/ui';
import { useCart } from '../context/cart';
import { useFetch } from '../hooks/useFetch';
import { discountPercent, taka } from '../lib/format';
import type { Product } from '../types';

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const state = useFetch<Product>(`/products/${id}`);
  const { add } = useCart();
  const [adding, setAdding] = useState(false);

  return (
    <div className="container-page pt-6">
      <Link href="/shop" className="text-sm text-brand underline">
        Back to shop
      </Link>
      <div className="mt-5">
        <Async state={state}>
          {(product) => (
            <div className="grid gap-10 md:grid-cols-2">
              <TiltCard className="card p-4 shadow-xl shadow-brand/10">
                <img
                  src={product.image}
                  alt={product.name}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              </TiltCard>

              <div className="space-y-4">
                <p className="text-sm text-muted">{product.category?.name}</p>
                <h1 className="heading">{product.name}</h1>
                <p>
                  <span className="text-3xl font-semibold text-brand">
                    {taka(product.finalPrice)}
                  </span>
                  <span className="text-muted"> / {product.unit}</span>
                  {product.finalPrice < product.price && (
                    <span className="ml-3 text-sm">
                      <s className="text-muted">{taka(product.price)}</s>{' '}
                      <span className="font-semibold text-deal">
                        {discountPercent(product.price, product.finalPrice)}%
                        off
                      </span>
                    </span>
                  )}
                </p>
                <p className={product.stock ? 'text-olive' : 'text-deal'}>
                  {product.stock ? `${product.stock} in stock` : 'Out of stock'}
                </p>
                <p className="max-w-prose whitespace-pre-line leading-7 text-muted">
                  {product.description}
                </p>
                <div className="card p-4 text-sm">
                  <p className="font-semibold">{product.store?.name}</p>
                  <p className="text-muted">{product.store?.address}</p>
                  <p className="text-muted">{product.store?.phone}</p>
                </div>
                <button
                  className="btn btn-primary px-10 py-3"
                  disabled={!product.stock || adding}
                  onClick={async () => {
                    setAdding(true);
                    await add(product._id);
                    setAdding(false);
                  }}
                >
                  {adding && <Spinner />}
                  Add to cart
                </button>
              </div>
            </div>
          )}
        </Async>
      </div>
    </div>
  );
}
