"use client";

import useSWR from "swr";

/**
 * Single fetch layer for the public API.
 *
 * Empty base URL means same-origin, which hits the mock route handlers in
 * `app/api/v1/*` — that is the offline mode. Point
 * NEXT_PUBLIC_API_BASE_URL at the FastAPI backend to use real data.
 */
const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

/** True once the site is wired to the real backend. */
export const usingBackend = BASE !== "";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public payload?: unknown
  ) {
    super(message);
  }
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init.headers },
    // Session cookies are httpOnly and cross-origin in production, so
    // they only travel when credentials are included explicitly
    credentials: "include",
  });

  if (!res.ok) {
    let payload: unknown;
    try {
      payload = await res.json();
    } catch {
      payload = undefined;
    }
    throw new ApiError(res.status, `API ${res.status} for ${path}`, payload);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function apiFetch<T>(path: string): Promise<T> {
  return request<T>(path);
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const csrf = readCookie("qp_csrf");
  return request<T>(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Double-submit token: the backend requires it on state-changing
      // requests made with a session cookie
      ...(csrf ? { "X-CSRF-Token": csrf } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export function useApi<T>(path: string | null) {
  return useSWR<T>(path, (p: string) => apiFetch<T>(p), {
    revalidateOnFocus: false,
    refreshInterval: 5 * 60 * 1000,
  });
}
