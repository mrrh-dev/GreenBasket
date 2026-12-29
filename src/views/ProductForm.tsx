'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { ImageUpload } from '../components/ImageUpload';
import { Async, Field, SubmitButton } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { api, errorMessage } from '../lib/api';
import type { Category, Product, Store } from '../types';

export default function ProductForm() {
  const { id } = useParams<{ id?: string }>();
  const product = useFetch<Product>(id ? `/manager/products/${id}` : null);
  const store = useFetch<Store>('/manager/store');
  const categories = useFetch<Category[]>('/categories');

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="heading">{id ? 'Edit product' : 'Add product'}</h1>
      <Async state={store}>
        {(own) => (
          <Async state={categories}>
            {(list) =>
              id ? (
                // /manager/products/:id returns category as an id, which the form accepts.
                <Async state={product}>
                  {(current) => (
                    <Form store={own} categories={list} product={current} />
                  )}
                </Async>
              ) : (
                <Form key="new" store={own} categories={list} />
              )
            }
          </Async>
        )}
      </Async>
    </div>
  );
}

function Form({
  store,
  categories,
  product,
}: {
  store: Store;
  categories: Category[];
  product?: Product;
}) {
  const router = useRouter();
  const [image, setImage] = useState(product?.image ?? '');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!image) {
      toast.error('Upload a product image first');
      return;
    }
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? '');
    const body = {
      name: text('name'),
      description: text('description'),
      category: text('category'),
      unit: text('unit'),
      image,
      price: Number(text('price')),
      discountPrice: text('discountPrice')
        ? Number(text('discountPrice'))
        : null,
      stock: Number(text('stock')),
    };

    setBusy(true);
    try {
      await api(
        product ? `/manager/products/${product._id}` : '/manager/products',
        {
          method: product ? 'PUT' : 'POST',
          body,
        },
      );
      toast.success(product ? 'Product updated' : 'Product added');
      router.push('/dashboard/manager/products');
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  const currentCategory = product?.category as unknown as string | undefined;

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <ImageUpload value={image} onChange={setImage} />
      </div>
      <Field
        label="Product name"
        name="name"
        defaultValue={product?.name}
        required
      />
      <label className="block text-sm font-medium">
        Category
        <select
          name="category"
          className="input mt-1 font-normal"
          defaultValue={currentCategory}
          required
        >
          <option value="">Select a category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <Field label="Store name" value={store.name} readOnly />
      <Field
        label="Unit (kg, litre, dozen…)"
        name="unit"
        defaultValue={product?.unit}
        required
      />
      <Field
        label="Price (৳)"
        name="price"
        type="number"
        min="1"
        step="0.01"
        defaultValue={product?.price}
        required
      />
      <Field
        label="Discounted price (optional)"
        name="discountPrice"
        type="number"
        min="1"
        step="0.01"
        defaultValue={product?.discountPrice}
      />
      <Field
        label="Stock quantity"
        name="stock"
        type="number"
        min="0"
        step="1"
        defaultValue={product?.stock}
        required
      />
      <label className="block text-sm font-medium sm:col-span-2">
        Description
        <textarea
          name="description"
          className="input mt-1 min-h-28 font-normal"
          minLength={10}
          defaultValue={product?.description}
          required
        />
      </label>
      <div className="sm:col-span-2">
        <SubmitButton busy={busy}>
          {product ? 'Save product' : 'Add product'}
        </SubmitButton>
      </div>
    </form>
  );
}
