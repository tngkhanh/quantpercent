/**
 * Mock API contract check: fetches every §19 endpoint against a running
 * dev server and validates payloads with the shared Zod schemas.
 * Run: npx tsx scripts/check-api.ts [baseUrl]
 */
import {
  ConstituentsSchema,
  DataFreshnessReportSchema,
  ForecastHistorySchema,
  ForecastRecordSchema,
  HistorySchema,
  MarketOverviewSchema,
  ModelStatusReportSchema,
  PerformanceSeriesSchema,
  QuoteSchema,
  RiskDashboardSchema,
  SimulationSchema,
  StrategyMetricsSchema,
  SystemStatusSchema,
} from "../lib/api/types";
import { z } from "zod";

const BASE = process.argv[2] ?? "http://localhost:3000";

let failures = 0;

async function check(path: string, schema: z.ZodTypeAny, expectStatus = 200) {
  try {
    const res = await fetch(`${BASE}${path}`);
    if (res.status !== expectStatus) {
      failures++;
      console.error(`✗ ${path} — expected ${expectStatus}, got ${res.status}`);
      return;
    }
    if (expectStatus !== 200) {
      console.log(`✓ ${path} → ${res.status}`);
      return;
    }
    const json = await res.json();
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      failures++;
      console.error(`✗ ${path} — schema mismatch:`);
      console.error(parsed.error.issues.slice(0, 5));
    } else {
      console.log(`✓ ${path}`);
    }
  } catch (e) {
    failures++;
    console.error(`✗ ${path} — ${(e as Error).message}`);
  }
}

const ModelsListSchema = z.object({
  models: z.array(
    z.object({
      slug: z.string(),
      name: z.string(),
      code: z.string(),
      markets: z.array(z.string()),
      category: z.string(),
      status: z.string(),
      version: z.string(),
      horizons: z.array(z.number()),
    })
  ),
});

const LatestSchema = z.object({ records: z.array(ForecastRecordSchema) });

const StrategiesListSchema = z.object({
  strategies: z.array(
    z.object({
      slug: z.string(),
      result_type: z.string(),
      asset: z.string(),
      period_start: z.string(),
      period_end: z.string(),
      code_version: z.string(),
      headline: z.object({
        totalReturn: z.number().nullable(),
        netPoints: z.number().nullable(),
        trades: z.number().nullable(),
      }),
    })
  ),
});

async function main() {
  await check("/api/v1/market/overview", MarketOverviewSchema);
  await check("/api/v1/market/VNINDEX/quote", QuoteSchema);
  await check("/api/v1/market/VN30/quote", QuoteSchema);
  await check("/api/v1/market/VN30F1M/quote", QuoteSchema);
  await check("/api/v1/market/VNINDEX/history?count=250", HistorySchema);
  await check("/api/v1/market/vn30/constituents", ConstituentsSchema);
  await check("/api/v1/market/risk", RiskDashboardSchema);
  await check("/api/v1/models", ModelsListSchema);
  await check("/api/v1/models/raemf-mc/latest", LatestSchema);
  await check("/api/v1/models/rarf-fhe/latest?symbol=VN30", LatestSchema);
  await check("/api/v1/models/raemf-mc/history", ForecastHistorySchema);
  await check("/api/v1/strategies", StrategiesListSchema);
  for (const slug of [
    "vn30f1m-validation-2024",
    "vn30f1m-walk-forward",
    "vn30f1m-multiseed-test",
  ]) {
    await check(`/api/v1/strategies/${slug}/performance`, PerformanceSeriesSchema);
    await check(`/api/v1/strategies/${slug}/metrics`, StrategyMetricsSchema);
  }
  // Only the multi-seed run produced a distribution over seeds
  await check(
    "/api/v1/strategies/vn30f1m-multiseed-test/simulations",
    SimulationSchema
  );
  await check(
    "/api/v1/strategies/vn30f1m-validation-2024/simulations",
    z.any(),
    404
  );
  await check("/api/v1/status", SystemStatusSchema);
  await check("/api/v1/data-freshness", DataFreshnessReportSchema);
  await check("/api/v1/model-status", ModelStatusReportSchema);

  // Simulated states (§16.4)
  await check("/api/v1/market/overview?mock_state=stale", MarketOverviewSchema);
  await check("/api/v1/market/overview?mock_state=empty", MarketOverviewSchema);
  await check("/api/v1/market/overview?mock_state=error", z.any(), 500);
  await check("/api/v1/market/overview?mock_state=maintenance", z.any(), 503);
  await check("/api/v1/models/nonexistent/latest", z.any(), 404);

  console.log(
    failures === 0 ? "\nAll API checks passed." : `\n${failures} check(s) FAILED.`
  );
  process.exit(failures === 0 ? 0 : 1);
}

main();
