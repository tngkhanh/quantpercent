/**
 * Which data source the site is running against.
 *
 * Empty NEXT_PUBLIC_API_BASE_URL means the built-in mock API in
 * `app/api/v1/*` — fabricated market data, useful for demonstrating the
 * interface without a backend. Anything else means the real backend.
 *
 * This distinction decides whether market figures may be labelled as
 * illustrative: mislabelling in either direction is a factual error, so
 * every notice about mock data reads this rather than hard-coding it.
 *
 * Safe in both server and client components: NEXT_PUBLIC_* values are
 * inlined at build time.
 */
export const usingMockData = !process.env.NEXT_PUBLIC_API_BASE_URL;

export const usingBackend = !usingMockData;
