'use client';

import { Leaf, ShieldCheck, Tag, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { Hero } from '../components/Hero';
import { ProductCard } from '../components/ProductCard';
import { TiltCard } from '../components/TiltCard';
import { Async, EmptyState, Reveal, SkeletonGrid } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { discountPercent, taka } from '../lib/format';
import type { Category, Page, Product, Store } from '../types';

const BENEFITS = [
  [
    Leaf,
    'Fresh and quality products',
    'Stores pick and pack your items the day they leave.',
  ],
  [Tag, 'Affordable prices', 'Regular and sale prices are shown side by side.'],
  [
    Truck,
    'Fast home delivery',
    'Follow every order from confirmation to your door.',
  ],
  [
    ShieldCheck,
    'Secure payment',
    'Pay by card through Stripe, or in cash on delivery.',
  ],
] as const;

const STEPS = [
  ['Choose', 'Browse stores and add what you need to your basket.'],
  ['Check out', 'Enter your address and pick card or cash.'],
  ['Receive', 'Your store confirms, packs and delivers the order.'],
];

function Products({
  query,
  offers = false,
}: {
  query: string;
  offers?: boolean;
}) {
  const state = useFetch<Page<Product>>(`/products?${query}`);

  return (
    <Async state={state} skeleton={<SkeletonGrid count={4} />}>
      {({ items }) => {
        if (!items.length) {
          return (
            <EmptyState
              title={offers ? 'No offers right now' : 'No products yet'}
            />
          );
        }
        return (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p) =>
              offers ? (
                <Offer key={p._id} product={p} />
              ) : (
                <ProductCard key={p._id} product={p} />
              ),
            )}
          </div>
        );
      }}
    </Async>
  );
}

function Offer({ product }: { product: Product }) {
  return (
    <TiltCard className="card flex h-full flex-col items-center p-4 text-center">
      <img
        src={product.image}
        alt={product.name}
        className="aspect-square w-32 rounded-full border-4 border-mint object-cover"
      />
      <p className="mt-3 rounded-full bg-deal px-3 py-1 text-xs font-semibold text-white">
        Save {discountPercent(product.price, product.finalPrice)}%
      </p>
      <h3 className="mt-2 line-clamp-1 font-semibold">{product.name}</h3>
      <p className="mb-3">
        <s className="mr-2 text-sm text-muted">{taka(product.price)}</s>
        <span className="font-semibold text-brand">
          {taka(product.finalPrice)}
        </span>
      </p>
      <Link
        className="btn btn-primary btn-sm mt-auto"
        href={`/products/${product._id}`}
      >
        Shop now
      </Link>
    </TiltCard>
  );
}

export default function Home() {
  const categories = useFetch<Category[]>('/categories');
  const stores = useFetch<Store[]>('/stores');

  return (
    <>
      <Hero />

      <div className="container-page space-y-24">
        <Reveal>
          <h2 className="heading mb-6">Featured products</h2>
          <Products query="limit=8" />
        </Reveal>

        <Reveal className="rounded-3xl bg-mint/50 p-5 sm:p-8">
          <h2 className="heading mb-6">Special offers</h2>
          <Products query="onSale=true&inStock=true&limit=4" offers />
        </Reveal>

        <Reveal>
          <h2 className="heading mb-6">Why choose GreenBasket?</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map(([Icon, title, text]) => (
              <TiltCard key={title} className="card h-full p-6">
                <Icon className="size-9 text-brand" />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
              </TiltCard>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <h2 className="heading mb-6">How it works</h2>
          <ol className="grid gap-5 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-content-center rounded-full bg-brand font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm leading-6 text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal>
          <h2 className="heading mb-6">Shop by category</h2>
          <Async
            state={categories}
            skeleton={<SkeletonGrid count={4} className="h-14" />}
          >
            {(list) =>
              list.length ? (
                <div className="flex flex-wrap gap-3">
                  {list.map((c) => (
                    <motion.div key={c._id} whileHover={{ y: -4 }}>
                      <Link
                        href={`/shop?category=${c._id}`}
                        className="card flex items-center gap-3 px-5 py-3 text-sm font-medium"
                      >
                        {c.image && (
                          <img
                            src={c.image}
                            alt=""
                            className="size-8 rounded-full object-cover"
                          />
                        )}
                        {c.name}
                      </Link>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No categories yet" />
              )
            }
          </Async>
        </Reveal>

        <Reveal>
          <h2 className="heading mb-6">Our grocery stores</h2>
          <Async
            state={stores}
            skeleton={<SkeletonGrid count={4} className="h-40" />}
          >
            {(list) =>
              list.length ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((store) => (
                    <TiltCard
                      key={store._id}
                      className="card flex h-full flex-col p-5"
                    >
                      {store.image && (
                        <img
                          src={store.image}
                          alt=""
                          className="mb-4 aspect-video w-full rounded-xl object-cover"
                        />
                      )}
                      <h3 className="font-semibold">{store.name}</h3>
                      <p className="mb-4 text-sm text-muted">{store.address}</p>
                      <Link
                        className="btn btn-soft btn-sm mt-auto self-start"
                        href={`/shop?store=${store._id}`}
                      >
                        Browse products
                      </Link>
                    </TiltCard>
                  ))}
                </div>
              ) : (
                <EmptyState title="Stores are opening soon" />
              )
            }
          </Async>
        </Reveal>
      </div>
    </>
  );
}
