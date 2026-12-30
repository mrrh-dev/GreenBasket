'use client';

import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { ImageUpload } from '../../components/ImageUpload';
import { Table } from '../../components/PagedTable';
import {
  Async,
  Badge,
  EmptyState,
  Field,
  SubmitButton,
} from '../../components/ui';
import { useFetch } from '../../hooks/useFetch';
import { api, errorMessage } from '../../lib/api';
import type { Category, Store, User } from '../../types';

/** Create, update and delete actions shared by the store and category screens. */
function useEditor<T extends { _id: string }>(
  path: string,
  reload: () => void,
) {
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [busy, setBusy] = useState(false);
  const current = editing === 'new' ? undefined : (editing ?? undefined);

  const save = async (body: unknown) => {
    setBusy(true);
    try {
      await api(current ? `${path}/${current._id}` : path, {
        method: current ? 'PUT' : 'POST',
        body,
      });
      toast.success('Saved');
      setEditing(null);
      reload();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this permanently?')) return;
    try {
      await api(`${path}/${id}`, { method: 'DELETE' });
      toast.success('Deleted');
      reload();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return { editing, setEditing, current, busy, save, remove };
}

const RowActions = ({
  edit,
  remove,
}: {
  edit: () => void;
  remove: () => void;
}) => (
  <div className="flex gap-2">
    <button className="btn btn-soft btn-sm" onClick={edit}>
      Edit
    </button>
    <button className="btn btn-danger btn-sm" onClick={remove}>
      Delete
    </button>
  </div>
);

export function Stores() {
  const stores = useFetch<Store[]>('/admin/stores');
  const managers = useFetch<User[]>('/admin/managers');
  const editor = useEditor<Store>('/admin/stores', stores.reload);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="heading">Stores</h1>
        <button
          className="btn btn-primary"
          onClick={() => editor.setEditing('new')}
        >
          Add store
        </button>
      </div>

      {editor.editing && (
        <StoreForm
          key={editor.current?._id ?? 'new'}
          store={editor.current}
          managers={managers.data ?? []}
          busy={editor.busy}
          onSave={editor.save}
          onCancel={() => editor.setEditing(null)}
        />
      )}

      <Async state={stores}>
        {(list) =>
          list.length ? (
            <Table
              rows={list}
              reload={stores.reload}
              columns={[
                { header: 'Store', cell: (s) => s.name },
                { header: 'Address', cell: (s) => s.address },
                {
                  header: 'Manager',
                  cell: (s) => s.manager?.name ?? 'Unassigned',
                },
                {
                  header: 'Status',
                  cell: (s) => (
                    <Badge text={s.isActive ? 'Active' : 'Inactive'} />
                  ),
                },
                {
                  header: 'Actions',
                  cell: (s) => (
                    <RowActions
                      edit={() => editor.setEditing(s)}
                      remove={() => editor.remove(s._id)}
                    />
                  ),
                },
              ]}
            />
          ) : (
            <EmptyState title="No stores yet" />
          )
        }
      </Async>
    </div>
  );
}

function StoreForm({
  store,
  managers,
  busy,
  onSave,
  onCancel,
}: {
  store?: Store;
  managers: User[];
  busy: boolean;
  onSave: (body: unknown) => void;
  onCancel: () => void;
}) {
  const [image, setImage] = useState(store?.image ?? '');
  const [manager, setManager] = useState(store?.manager?._id ?? '');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSave({
      ...Object.fromEntries(data),
      image,
      manager,
      isActive: data.has('isActive'),
    });
  };

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2">
      <Field
        label="Store name"
        name="name"
        defaultValue={store?.name}
        required
      />
      <Field
        label="Address"
        name="address"
        defaultValue={store?.address}
        minLength={5}
        required
      />
      <Field label="Phone" name="phone" defaultValue={store?.phone} />
      <Field
        label="Description"
        name="description"
        defaultValue={store?.description}
      />
      <label className="block text-sm font-medium">
        Store manager
        <select
          className="input mt-1 font-normal"
          value={manager}
          onChange={(e) => setManager(e.target.value)}
        >
          <option value="">Unassigned</option>
          {managers.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name} ({m.email})
            </option>
          ))}
        </select>
      </label>
      <ImageUpload value={image} onChange={setImage} />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          className="size-4 accent-brand"
          defaultChecked={store?.isActive ?? true}
        />
        Store is active
      </label>
      <div className="flex gap-3 sm:col-span-2">
        <SubmitButton busy={busy}>Save store</SubmitButton>
        <button type="button" className="btn btn-soft" onClick={onCancel}>
          Close
        </button>
      </div>
    </form>
  );
}

export function Categories() {
  const categories = useFetch<Category[]>('/categories');
  const editor = useEditor<Category>('/admin/categories', categories.reload);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="heading">Categories</h1>
        <button
          className="btn btn-primary"
          onClick={() => editor.setEditing('new')}
        >
          Add category
        </button>
      </div>

      {editor.editing && (
        <CategoryForm
          key={editor.current?._id ?? 'new'}
          category={editor.current}
          busy={editor.busy}
          onSave={editor.save}
          onCancel={() => editor.setEditing(null)}
        />
      )}

      <Async state={categories}>
        {(list) =>
          list.length ? (
            <Table
              rows={list}
              reload={categories.reload}
              columns={[
                { header: 'Category', cell: (c) => c.name },
                {
                  header: 'Actions',
                  cell: (c) => (
                    <RowActions
                      edit={() => editor.setEditing(c)}
                      remove={() => editor.remove(c._id)}
                    />
                  ),
                },
              ]}
            />
          ) : (
            <EmptyState title="No categories yet" />
          )
        }
      </Async>
    </div>
  );
}

function CategoryForm({
  category,
  busy,
  onSave,
  onCancel,
}: {
  category?: Category;
  busy: boolean;
  onSave: (body: unknown) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(category?.name ?? '');
  const [image, setImage] = useState(category?.image ?? '');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ name, image });
      }}
      className="card grid gap-4 p-6 sm:grid-cols-2"
    >
      <Field
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <ImageUpload value={image} onChange={setImage} />
      <div className="flex gap-3 sm:col-span-2">
        <SubmitButton busy={busy || !image}>Save category</SubmitButton>
        <button type="button" className="btn btn-soft" onClick={onCancel}>
          Close
        </button>
      </div>
    </form>
  );
}
