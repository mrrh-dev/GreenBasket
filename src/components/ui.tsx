'use client';

import { AlertCircle, Eye, EyeOff, Loader2, ShoppingBasket } from 'lucide-react';
import { motion } from 'motion/react';
import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import Link from 'next/link';
import type { Page } from '../types';

export const Spinner = () => (
  <Loader2 className="size-4 animate-spin" aria-label="Loading" />
);

export function PageLoader() {
  return (
    <div
      className="grid min-h-[50vh] place-content-center text-brand"
      role="status"
    >
      <Loader2 className="size-10 animate-spin" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function SkeletonGrid({ count = 8, className = 'h-72' }) {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
      aria-busy
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`skeleton ${className}`} />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <ShoppingBasket className="size-10 text-olive" />
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}

export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div
      className="card flex flex-col items-center gap-3 px-6 py-14 text-center"
      role="alert"
    >
      <AlertCircle className="size-10 text-deal" />
      <p className="font-semibold">{message}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {retry && (
          <button className="btn btn-primary" onClick={retry}>
            Try again
          </button>
        )}
        <Link className="btn btn-soft" href="/">
          Go home
        </Link>
      </div>
    </div>
  );
}

interface AsyncProps<T> {
  state: { data?: T; error?: string; loading: boolean; reload: () => void };
  skeleton?: ReactNode;
  children: (data: T) => ReactNode;
}

/** Renders the loading, error and ready states of a useFetch result. */
export function Async<T>({ state, skeleton, children }: AsyncProps<T>) {
  if (state.error)
    return <ErrorState message={state.error} retry={state.reload} />;
  if (state.data === undefined) return skeleton ?? <PageLoader />;
  return children(state.data);
}

export function Pagination({
  data,
  onChange,
}: {
  data: Pick<Page<unknown>, 'page' | 'pages'>;
  onChange: (page: number) => void;
}) {
  if (data.pages <= 1) return null;
  return (
    <nav
      className="mt-8 flex items-center justify-center gap-4"
      aria-label="Pagination"
    >
      <button
        className="btn btn-soft btn-sm"
        disabled={data.page <= 1}
        onClick={() => onChange(data.page - 1)}
      >
        Previous
      </button>
      <span className="text-sm text-muted">
        Page {data.page} of {data.pages}
      </span>
      <button
        className="btn btn-soft btn-sm"
        disabled={data.page >= data.pages}
        onClick={() => onChange(data.page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

export function Field({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        className="input mt-1 font-normal"
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-deal">{error}</span>}
    </label>
  );
}

export function PasswordField({
  label,
  error,
  id,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string;
  error?: string;
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [visible, setVisible] = useState(false);

  return (
    <div className="text-sm font-medium">
      <label htmlFor={inputId} className="block">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          className="input pr-11 font-normal"
          aria-invalid={Boolean(error)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 grid w-11 place-content-center rounded-r-xl text-muted transition hover:text-brand"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden />
          ) : (
            <Eye className="size-4" aria-hidden />
          )}
        </button>
      </div>
      {error && <span className="mt-1 block text-xs text-deal">{error}</span>}
    </div>
  );
}

export function SubmitButton({
  busy,
  children,
}: {
  busy: boolean;
  children: ReactNode;
}) {
  return (
    <button className="btn btn-primary w-full" disabled={busy}>
      {busy && <Spinner />}
      {children}
    </button>
  );
}

const TONES: Record<string, string> = {
  Delivered: 'bg-mint text-brand-dark',
  Paid: 'bg-mint text-brand-dark',
  Cancelled: 'bg-red-50 text-deal',
  Unpaid: 'bg-amber-50 text-amber-800',
};

export const Badge = ({ text }: { text: string }) => (
  <span
    className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${TONES[text] ?? 'bg-slate-100 text-slate-700'}`}
  >
    {text}
  </span>
);

/** Fades a section in when it first scrolls into view. */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5 }}
    >
      {children}
    </motion.section>
  );
}
