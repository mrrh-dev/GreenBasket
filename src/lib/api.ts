import { authClient } from './auth-client';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

let cached: { token: string; exp: number } | null = null;
let tokenEnabled = false;

/** Lets api() know whether there is a signed-in session that can issue JWTs. */
export function setTokenEnabled(enabled: boolean) {
  tokenEnabled = enabled;
  if (!enabled) cached = null;
}

/** Call after sign-in / sign-out so a stale token is never reused for another account. */
export function clearToken() {
  cached = null;
}

async function getToken(force = false): Promise<string | null> {
  if (!tokenEnabled) return null;
  if (!force && cached && cached.exp - Date.now() > 30_000) return cached.token;
  try {
    const { data } = await authClient.token();
    if (!data?.token) return null;
    const payload = JSON.parse(
      atob(data.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
    ) as { exp?: number };
    cached = { token: data.token, exp: (payload.exp ?? 0) * 1000 };
    return data.token;
  } catch {
    return null;
  }
}

async function send(path: string, { method = 'GET', body, signal }: Options, token: string | null) {
  try {
    return await fetch(`/api${path}`, {
      method,
      signal,
      credentials: 'same-origin',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, 'Cannot reach the server. Check your connection');
  }
}

export async function api<T = void>(path: string, options: Options = {}) {
  const token = await getToken();
  let response = await send(path, options, token);
  if (response.status === 401) {
    // The token may have just expired: force a fresh one and retry once.
    const fresh = await getToken(true);
    if (fresh && fresh !== token) response = await send(path, options, fresh);
  }

  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const body = data as { message?: string; error?: string } | null;
    throw new ApiError(
      response.status,
      body?.message ?? body?.error ?? 'Something went wrong. Please try again',
    );
  }
  return data as T;
}

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong';
