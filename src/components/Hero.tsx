'use client';

import { Truck } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TiltCard } from './TiltCard';

const SLIDES = [
  {
    kicker: 'Grocery shop',
    lead: 'We provide',
    title: 'Fresh grocery.',
    text: 'Keep it easy with simple but delicious recipes, from make-ahead lunches and midweek meals to fuss-free sides.',
    image: '/hero/basket.webp',
    alt: 'A woven basket full of fresh green vegetables',
    badge: 'Free delivery over ৳1000',
  },
  {
    kicker: 'Big deal',
    lead: 'Healthy',
    title: 'Fresh food.',
    text: 'Enjoy premium organic groceries and fresh produce delivered right to your door at unbeatable prices.',
    image: '/hero/salad.webp',
    alt: 'A bowl of cucumber, cherry tomato and spinach salad',
    badge: 'Up to 20% off',
  },
  {
    kicker: 'Home delivery',
    lead: 'Fill your cart,',
    title: 'we bring it.',
    text: 'Order from stores near you, pay by card or cash, and follow your delivery from the shelf to your door.',
    image: '/hero/cart.webp',
    alt: 'A shopping cart filled with fruit and vegetables',
    badge: 'Cash on delivery',
  },
];

const INTERVAL = 6000;

export function Hero() {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const slide = SLIDES[index];

  // Restarting on every index change gives a manually chosen slide its full time.
  useEffect(() => {
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % SLIDES.length),
      INTERVAL,
    );
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <section
      className="container-page relative pb-16 pt-6"
      aria-roledescription="carousel"
      data-hero
    >
      <div className="grid min-h-[30rem] items-center gap-8 md:grid-cols-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.4 }}
          >
            <p className="flex items-center gap-3 text-lg">
              <span className="h-1 w-7 rounded bg-ink" /> {slide.kicker}
            </p>
            <h1 className="mt-3">
              <span className="block text-4xl font-medium lg:text-5xl">
                {slide.lead}
              </span>
              <span className="block text-5xl font-semibold text-brand lg:text-7xl">
                {slide.title}
              </span>
            </h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted">
              {slide.text}
            </p>
            <Link
              className="btn btn-primary mt-8 px-9 py-3 text-base"
              href="/shop"
            >
              Shop now
            </Link>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, rotateY: reduced ? 0 : 40, scale: 0.9 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: reduced ? 0 : -40, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            style={{ transformPerspective: 1100 }}
          >
            <TiltCard
              strength={14}
              className="relative mx-auto grid h-80 max-w-md place-items-center lg:h-[26rem]"
            >
              <motion.img
                src={slide.image}
                alt={slide.alt}
                className="max-h-full w-full object-contain drop-shadow-2xl"
                style={{ z: 40 }}
                animate={reduced ? undefined : { y: [0, -14, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              <span
                className="absolute right-0 top-2 flex items-center gap-2 rounded-xl rounded-bl-none bg-brand px-4 py-2 text-xs font-semibold text-white shadow-xl"
                style={{ transform: 'translateZ(90px)' }}
              >
                <Truck className="size-4" /> {slide.badge}
              </span>
            </TiltCard>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex justify-center gap-2 md:justify-start">
        {SLIDES.map((s, i) => (
          <button
            key={s.image}
            onClick={() => setIndex(i)}
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index}
            className={`h-2.5 rounded-full transition-all ${i === index ? 'w-9 bg-brand' : 'w-2.5 bg-mint'}`}
          />
        ))}
      </div>
    </section>
  );
}
