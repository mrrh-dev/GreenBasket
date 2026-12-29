'use client';

import toast from 'react-hot-toast';
import Link from 'next/link';
import { PagedTable, type Column } from '../components/PagedTable';
import { useAuth } from '../context/auth';
import { api, errorMessage } from '../lib/api';
import { taka } from '../lib/format';
import type { Product } from '../types';

/** "My store" for managers, and the platform-wide product list for admins. */
export default function Products() {
  const isAdmin = useAuth().user?.role === 'admin';
  const base = isAdmin ? '/admin/products' : '/manager/products';

  const remove = async (product: Product, reload: () => void) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await api(`${base}/${product._id}`, { method: 'DELETE' });
      toast.success('Product deleted');
      reload();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const columns: Column<Product>[] = [
    {
      header: 'Product',
      cell: (p) => (
        <div className="flex min-w-56 items-center gap-3">
          <img
            src={p.image}
            alt=""
            className="size-12 rounded-lg object-cover"
          />
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="line-clamp-1 max-w-56 text-xs text-muted">
              {p.description}
            </p>
          </div>
        </div>
      ),
    },
    { header: 'Category', cell: (p) => p.category?.name },
    ...(isAdmin
      ? [{ header: 'Store', cell: (p: Product) => p.store?.name }]
      : []),
    {
      header: 'Price',
      cell: (p) => (
        <>
          {taka(p.finalPrice)} / {p.unit}
          {p.finalPrice < p.price && (
            <s className="ml-2 text-xs text-muted">{taka(p.price)}</s>
          )}
        </>
      ),
    },
    { header: 'Stock', cell: (p) => p.stock },
    {
      header: 'Actions',
      cell: (p, reload) => (
        <div className="flex gap-2">
          {!isAdmin && (
            <Link
              className="btn btn-soft btn-sm"
              href={`/dashboard${base}/${p._id}/edit`}
            >
              Edit
            </Link>
          )}
          <button
            className="btn btn-danger btn-sm"
            onClick={() => remove(p, reload)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="heading">{isAdmin ? 'All products' : 'My store'}</h1>
      <PagedTable
        path={base}
        columns={columns}
        empty="No products are available"
      />
    </div>
  );
}
