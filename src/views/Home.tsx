'use client';

import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  ShieldCheck,
  Tag,
  Truck,
} from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Hero } from '../components/Hero';
import { ProductCard } from '../components/ProductCard';
import { TiltCard } from '../components/TiltCard';
import { Async, EmptyState, Reveal, SkeletonGrid } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { api, errorMessage } from '../lib/api';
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

function Products({ query }: { query: string }) {
  const state = useFetch<Page<Product>>(`/products?${query}`);

  return (
    <Async state={state} skeleton={<SkeletonGrid count={4} />}>
      {({ items }) => {
        if (!items.length) {
          return <EmptyState title="No products yet" />;
        }
        return (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        );
      }}
    </Async>
  );
}

const OFFER_PAGE_LIMIT = 50;

/** Loads every on-sale product, following pagination until the last page. */
function useOffers() {
  const [state, setState] = useState<{ data?: Product[]; error?: string }>({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({});

    (async () => {
      try {
        const params = `onSale=true&inStock=true&limit=${OFFER_PAGE_LIMIT}`;
        const first = await api<Page<Product>>(`/products?${params}&page=1`, {
          signal: controller.signal,
        });
        const rest = await Promise.all(
          Array.from({ length: Math.max(0, first.pages - 1) }, (_, i) =>
            api<Page<Product>>(`/products?${params}&page=${i + 2}`, {
              signal: controller.signal,
            }),
          ),
        );
        setState({
          data: [...first.items, ...rest.flatMap((page) => page.items)],
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          setState({ error: errorMessage(error) });
        }
      }
    })();

    return () => controller.abort();
  }, [version]);

  return {
    data: state.data,
    error: state.error,
    loading: state.data === undefined,
    reload: () => setVersion((v) => v + 1),
  };
}

function OfferCarousel({ products }: { products: Product[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 1);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  };

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [products.length]);

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left:
        direction * Math.max(Math.round(track.clientWidth * 0.8), 280),
      behavior: 'smooth',
    });
  };

  return (
    <>
      <h2 className="heading mb-6">Special offers</h2>

      <div className="relative">
        <div
          ref={trackRef}
          onScroll={update}
          role="region"
          aria-label="Special offers carousel"
          tabIndex={0}
          className="no-scrollbar -mx-1 flex snap-x snap-mandatory items-stretch gap-5 overflow-x-auto px-1 pb-2 pt-1"
        >
          {products.map((product) => (
            <div
              key={product._id}
              className="w-[16.5rem] shrink-0 snap-start sm:w-[17.5rem]"
            >
              <Offer product={product} />
            </div>
          ))}
        </div>

        {products.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous offers"
              className="absolute left-2 top-1/2 z-10 grid size-10 -translate-y-1/2 place-content-center rounded-full border border-mint bg-white text-brand shadow-lg transition hover:bg-mint/60 disabled:pointer-events-none disabled:opacity-0"
              disabled={!canPrev}
              onClick={() => scroll(-1)}
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next offers"
              className="absolute right-2 top-1/2 z-10 grid size-10 -translate-y-1/2 place-content-center rounded-full border border-mint bg-white text-brand shadow-lg transition hover:bg-mint/60 disabled:pointer-events-none disabled:opacity-0"
              disabled={!canNext}
              onClick={() => scroll(1)}
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>
    </>
  );
}

function OffersSkeleton() {
  return (
    <>
      <h2 className="heading mb-6">Special offers</h2>
      <div className="flex gap-5 overflow-hidden" aria-busy>
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="skeleton h-80 w-[16.5rem] shrink-0 sm:w-[17.5rem]"
          />
        ))}
      </div>
    </>
  );
}

function SpecialOffers() {
  const state = useOffers();

  return (
    <Reveal className="rounded-3xl bg-mint/50 p-5 sm:p-8">
      <Async state={state} skeleton={<OffersSkeleton />}>
        {(products) =>
          products.length ? (
            <OfferCarousel products={products} />
          ) : (
            <>
              <h2 className="heading mb-6">Special offers</h2>
              <EmptyState title="No offers right now" />
            </>
          )
        }
      </Async>
    </Reveal>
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

        <SpecialOffers />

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
