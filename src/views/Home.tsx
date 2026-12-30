'use client';

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Tag,
  Truck,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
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
  [
    Search,
    'Choose',
    'Browse stores and add what you need to your basket.',
  ],
  [
    ShoppingBasket,
    'Check out',
    'Enter your address and pick card or cash.',
  ],
  [
    Truck,
    'Receive',
    'Your store confirms, packs and delivers the order.',
  ],
] as const;

const CATEGORY_GRID_LIMIT = 8;

function SectionIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
        <span className="h-px w-6 bg-brand" aria-hidden />
        {eyebrow}
      </p>
      <h2 className="heading mt-2">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
    </div>
  );
}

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

function CategoryTile({
  category,
  index,
  reduced,
}: {
  category: Category;
  index: number;
  reduced: boolean;
}) {
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
    >
      <Link
        href={`/shop?category=${category._id}`}
        className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-mint bg-mint shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/20 focus-visible:-translate-y-1"
      >
        {category.image ? (
          <img
            src={category.image}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-mint text-brand-dark">
            <Leaf
              className="absolute right-4 top-4 size-10 text-brand/20"
              aria-hidden
            />
            <span className="text-4xl font-semibold text-brand-dark/75">
              {category.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <div
          className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/30 to-transparent"
          aria-hidden
        />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4">
          <span className="line-clamp-2 text-sm font-semibold text-white drop-shadow-sm sm:text-base">
            {category.name}
          </span>
          <span className="grid size-9 shrink-0 place-content-center rounded-full bg-white/95 text-brand shadow-sm transition duration-300 group-hover:translate-x-1">
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

function CategoryCarousel({
  categories,
  reduced,
}: {
  categories: Category[];
  reduced: boolean;
}) {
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
  }, [categories.length]);

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left:
        direction * Math.max(Math.round(track.clientWidth * 0.8), 260),
      behavior: 'smooth',
    });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={update}
        role="region"
        aria-label="Categories carousel"
        tabIndex={0}
        className="no-scrollbar -mx-1 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto px-1 pb-2 pt-1"
      >
        {categories.map((category, i) => (
          <div
            key={category._id}
            className="w-60 shrink-0 snap-start sm:w-64"
          >
            <CategoryTile category={category} index={i} reduced={reduced} />
          </div>
        ))}
      </div>

      <button
        type="button"
        aria-label="Previous categories"
        className="absolute left-2 top-1/2 z-10 grid size-10 -translate-y-1/2 place-content-center rounded-full border border-mint bg-white text-brand shadow-lg transition hover:bg-mint/60 disabled:pointer-events-none disabled:opacity-0"
        disabled={!canPrev}
        onClick={() => scroll(-1)}
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        aria-label="Next categories"
        className="absolute right-2 top-1/2 z-10 grid size-10 -translate-y-1/2 place-content-center rounded-full border border-mint bg-white text-brand shadow-lg transition hover:bg-mint/60 disabled:pointer-events-none disabled:opacity-0"
        disabled={!canNext}
        onClick={() => scroll(1)}
      >
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}

function ShopByCategory() {
  const categories = useFetch<Category[]>('/categories');
  const reduced = useReducedMotion() ?? false;

  return (
    <section>
      <SectionIntro
        eyebrow="Browse"
        title="Shop by category"
        text="Find fresh picks sorted by the aisles you shop most."
      />
      <Async
        state={categories}
        skeleton={<SkeletonGrid count={4} className="aspect-[4/3]" />}
      >
        {(list) =>
          list.length ? (
            list.length <= CATEGORY_GRID_LIMIT ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {list.map((category, i) => (
                  <CategoryTile
                    key={category._id}
                    category={category}
                    index={i}
                    reduced={reduced}
                  />
                ))}
              </div>
            ) : (
              <CategoryCarousel categories={list} reduced={reduced} />
            )
          ) : (
            <EmptyState title="No categories yet" />
          )
        }
      </Async>
    </section>
  );
}

function HowItWorks() {
  const reduced = useReducedMotion() ?? false;

  return (
    <section className="rounded-3xl bg-mint/60 p-5 sm:p-8 lg:p-10">
      <SectionIntro
        eyebrow="Simple steps"
        title="How it works"
        text="From your basket to your doorstep in three easy steps."
      />
      <ol className="relative grid gap-10 md:grid-cols-3 md:gap-6">
        <div
          className="pointer-events-none absolute inset-x-[16%] top-6 hidden md:block"
          aria-hidden
        >
          <motion.div
            className="border-t-2 border-dashed border-brand/35"
            initial={reduced ? false : { scaleX: 0 }}
            whileInView={reduced ? undefined : { scaleX: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            style={{ transformOrigin: 'left' }}
          />
        </div>

        {STEPS.map(([Icon, title, text], i) => (
          <motion.li
            key={title}
            className="relative pl-16 md:pl-0 md:text-center"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: i * 0.12, ease: 'easeOut' }}
          >
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className="absolute -bottom-10 left-6 top-12 -translate-x-1/2 border-l-2 border-dashed border-brand/35 md:hidden"
              />
            )}
            <span className="absolute left-0 top-0 grid size-12 place-content-center rounded-full bg-white text-brand shadow-sm ring-4 ring-mint md:static md:mx-auto">
              <Icon className="size-5" aria-hidden />
            </span>
            <span
              className="block text-5xl font-semibold leading-none text-brand/15 md:mt-5 md:text-6xl"
              aria-hidden
            >
              0{i + 1}
            </span>
            <h3 className="mt-4 text-lg font-semibold md:mt-5">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
          </motion.li>
        ))}
      </ol>
      <div className="mt-10 flex justify-center">
        <Link className="btn btn-primary" href="/shop">
          Start shopping <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function WhyChoose() {
  const reduced = useReducedMotion() ?? false;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-mint/30 p-5 sm:p-10 lg:p-14">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            <span className="h-px w-6 bg-brand" aria-hidden />
            Why us
          </p>
          <h2 className="heading mt-2">Why choose GreenBasket?</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
            Everything you need for a simpler, fresher grocery run.
          </p>
          <span className="mt-5 block h-0.5 w-12 bg-brand" aria-hidden />

          <ul className="mt-8 space-y-6">
            {BENEFITS.map(([, title, text], i) => (
              <motion.li
                key={title}
                className="flex items-start gap-4"
                initial={reduced ? false : { opacity: 0, x: -20 }}
                whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.45,
                  delay: i * 0.08,
                  ease: 'easeOut',
                }}
              >
                <span className="grid size-11 shrink-0 place-content-center rounded-full rounded-bl-md bg-olive text-lg font-semibold text-white shadow-sm">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="mt-1 max-w-md text-sm leading-6 text-muted">
                    {text}
                  </p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        <motion.div
          className="relative mx-auto aspect-square w-full max-w-md"
          initial={reduced ? false : { opacity: 0, scale: 0.94 }}
          whileInView={reduced ? undefined : { opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <span
            className="absolute inset-0 rounded-full border border-olive/15"
            aria-hidden
          />
          <span
            className="absolute inset-[7%] rounded-full border border-dashed border-brand/20"
            aria-hidden
          />
          <span
            className="absolute inset-[13%] rounded-full bg-olive/90"
            aria-hidden
          />
          <img
            src="/hero/basket.webp"
            alt="A woven basket full of fresh green vegetables"
            loading="lazy"
            className="absolute inset-0 m-auto w-[84%] object-contain drop-shadow-2xl"
          />
        </motion.div>
      </div>
    </section>
  );
}

export default function Home() {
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

        <WhyChoose />

        <HowItWorks />

        <ShopByCategory />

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
