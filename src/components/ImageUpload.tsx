'use client';

import { useState, type ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import { api, errorMessage } from '../lib/api';
import { Spinner } from './ui';

const MAX_BYTES = 2 * 1024 * 1024;

const toDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that file'));
    reader.readAsDataURL(file);
  });

export function ImageUpload({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BYTES) {
      toast.error('Choose an image under 2 MB');
      return;
    }
    setBusy(true);
    try {
      const image = await toDataUrl(file);
      const { url } = await api<{ url: string }>('/uploads', {
        method: 'POST',
        body: { image },
      });
      onChange(url);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      {value && (
        <img
          src={value}
          alt="Preview"
          className="size-16 rounded-xl object-cover"
        />
      )}
      <label className="block flex-1 text-sm font-medium">
        Image
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="input mt-1 font-normal"
          onChange={upload}
          disabled={busy}
        />
      </label>
      {busy && <Spinner />}
    </div>
  );
}
