import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {};

/**
 * A production build without NEXT_PUBLIC_API_BASE_URL falls back to the
 * built-in mock API and would serve fabricated market figures as if they
 * were real. That is the one failure this project must not ship, so the
 * build fails instead of succeeding quietly.
 *
 * Set ALLOW_MOCK_PRODUCTION_BUILD=1 for the rare deliberate case (an
 * offline demonstration build).
 *
 * The phase arrives as an argument — reading process.env.NEXT_PHASE here
 * is not reliable, because the config is evaluated before Next sets it.
 */
export default function config(phase: string) {
  if (
    phase === "phase-production-build" &&
    !process.env.NEXT_PUBLIC_API_BASE_URL &&
    process.env.ALLOW_MOCK_PRODUCTION_BUILD !== "1"
  ) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL is not set: this build would serve mock " +
        "market data as if it were real. Point it at the backend, or set " +
        "ALLOW_MOCK_PRODUCTION_BUILD=1 if a demonstration build is intended."
    );
  }
  return withNextIntl(nextConfig);
}
