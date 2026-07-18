"use client";

import useSWR from "swr";

/**
 * Single fetch layer for the public API. Points at the local mock gateway
 * by default; set NEXT_PUBLIC_API_BASE_URL to switch to the real backend.
 */
const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new ApiError(res.status, `API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

export function useApi<T>(path: string | null) {
  return useSWR<T>(path, (p: string) => apiFetch<T>(p), {
    revalidateOnFocus: false,
    refreshInterval: 5 * 60 * 1000,
  });
}
