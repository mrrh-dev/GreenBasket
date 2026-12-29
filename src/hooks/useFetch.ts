'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../lib/api';

/** Loads data from a GET endpoint. Pass null to skip. */
export function useFetch<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: string }>({
    path: null,
  });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();

    api<T>(path, { signal: controller.signal })
      .then((data) => setState({ path, data }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ path, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [path, version]);

  const current = state.path === path;
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : undefined,
    loading: Boolean(path) && !current,
    reload: useCallback(() => setVersion((v) => v + 1), []),
  };
}
