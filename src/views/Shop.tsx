'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { Async, EmptyState, Pagination, SkeletonGrid } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import type { Category, Page, Product, Store } from '../types';

export default function Shop() {
  // Filters live in the URL, so reloading or sharing the page keeps them.
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const categories = useFetch<Category[]>('/categories');
  const stores = useFetch<Store[]>('/stores');

  const request = new URLSearchParams(params.toString());
  request.set('limit', '12');
  const products = useFetch<Page<Product>>(`/products?${request}`);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    const query = next.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    if (key === 'page') router.push(url, { scroll: false });
    else router.replace(url, { scroll: false });
  };

  useEffect(() => {
    if (search === (params.get('q') ?? '')) return;
    const timer = setTimeout(() => update('q', search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const value = (key: string) => params.get(key) ?? '';
  const select = (key: string, label: string, options: [string, string][]) => (
    <select
      className="input"
      aria-label={label}
      value={value(key)}
      onChange={(e) => update(key, e.target.value)}
    >
      {options.map(([id, name]) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );

  return (
    <div className="container-page pt-6">
      <h1 className="heading">Shop groceries</h1>

      <div className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          className="input"
          type="search"
          placeholder="Search fresh items"
          aria-label="Search products"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {select('category', 'Category', [
          ['', 'All categories'],
          ...(categories.data ?? []).map((c): [string, string] => [
            c._id,
            c.name,
          ]),
        ])}
        {select('store', 'Store', [
          ['', 'All stores'],
          ...(stores.data ?? []).map((s): [string, string] => [s._id, s.name]),
        ])}
        {select('sort', 'Sort by', [
          ['', 'Newest first'],
          ['priceAsc', 'Price: low to high'],
          ['priceDesc', 'Price: high to low'],
          ['name', 'Name: A to Z'],
        ])}
        <input
          className="input"
          type="number"
          min="0"
          placeholder="Min price"
          aria-label="Minimum price"
          value={value('minPrice')}
          onChange={(e) => update('minPrice', e.target.value)}
        />
        <input
          className="input"
          type="number"
          min="0"
          placeholder="Max price"
          aria-label="Maximum price"
          value={value('maxPrice')}
          onChange={(e) => update('maxPrice', e.target.value)}
        />
        {(['inStock', 'onSale'] as const).map((key) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-brand"
              checked={value(key) === 'true'}
              onChange={(e) => update(key, e.target.checked ? 'true' : '')}
            />
            {key === 'inStock' ? 'In stock only' : 'On sale only'}
          </label>
        ))}
      </div>

      <div className="mt-8">
        <Async state={products} skeleton={<SkeletonGrid />}>
          {(data) =>
            data.items.length ? (
              <>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {data.items.map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
                <Pagination
                  data={data}
                  onChange={(page) => update('page', String(page))}
                />
              </>
            ) : (
              <EmptyState title="No products match your search">
                <button
                  className="btn btn-soft"
                  onClick={() => {
                    setSearch('');
                    router.replace(pathname, { scroll: false });
                  }}
                >
                  Clear filters
                </button>
              </EmptyState>
            )
          }
        </Async>
      </div>
    </div>
  );
}
