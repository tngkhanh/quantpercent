import { z } from "zod";

/**
 * Public API schemas (spec §18). These define the exact shape the real
 * FastAPI backend will serve later — the mock route handlers validate
 * against them so the swap is transparent.
 */

export const RegimeSchema = z.enum([
  "bullish",
  "bullish_transition",
  "bearish",
  "bearish_transition",
  "sideways",
  "turbulent",
]);
export type Regime = z.infer<typeof RegimeSchema>;

export const RiskStateSchema = z.enum(["low", "moderate", "elevated", "high"]);
export type RiskState = z.infer<typeof RiskStateSchema>;

export const PublicSignalSchema = z.enum([
  "bullish",
  "neutral",
  "defensive",
  "high_risk",
  "low_conviction",
]);
export type PublicSignal = z.infer<typeof PublicSignalSchema>;

/** Freshness metadata required on every public payload (spec §20). */
export const FreshnessSchema = z.object({
  data_as_of: z.string(),
  generated_at: z.string(),
  source_status: z.enum(["ok", "delayed", "unavailable"]),
  is_stale: z.boolean(),
  delay_minutes: z.number(),
});
export type Freshness = z.infer<typeof FreshnessSchema>;

export const QuoteSchema = FreshnessSchema.extend({
  symbol: z.string(),
  name: z.string(),
  price: z.number(),
  change: z.number(),
  change_percent: z.number(),
  volume: z.number(),
  currency: z.string(),
});
export type Quote = z.infer<typeof QuoteSchema>;

export const OhlcvBarSchema = z.object({
  time: z.string(), // ISO date
  open: z.number(),
  high: z.number(),
  low: z.number(),
  close: z.number(),
  volume: z.number(),
});
export type OhlcvBar = z.infer<typeof OhlcvBarSchema>;

export const HistorySchema = FreshnessSchema.extend({
  symbol: z.string(),
  timeframe: z.string(),
  bars: z.array(OhlcvBarSchema),
});
export type History = z.infer<typeof HistorySchema>;

/** One public forecast record (spec §18 example). */
export const ForecastRecordSchema = FreshnessSchema.extend({
  model_id: z.string(),
  model_name: z.string(),
  model_version: z.string(),
  symbol: z.string(),
  timeframe: z.string(),
  horizon: z.number(),
  horizon_unit: z.literal("trading_days"),
  forecast_value: z.number(),
  forecast_return: z.number(),
  probability_up: z.number(),
  probability_down: z.number(),
  regime: RegimeSchema,
  regime_probability: z.number(),
  volatility: z.number(),
  interval_level: z.number(),
  interval_lower: z.number(),
  interval_upper: z.number(),
  risk_score: z.number(),
  risk_state: RiskStateSchema,
  status: z.enum(["active", "paper_trading", "experimental", "archived"]),
});
export type ForecastRecord = z.infer<typeof ForecastRecordSchema>;

/** Historical forecast vs realized value, for coverage/error review. */
export const ForecastHistoryPointSchema = z.object({
  forecast_at: z.string(),
  horizon: z.number(),
  predicted: z.number(),
  interval_lower: z.number(),
  interval_upper: z.number(),
  actual: z.number(),
  error_percent: z.number(),
  in_interval: z.boolean(),
});
export type ForecastHistoryPoint = z.infer<typeof ForecastHistoryPointSchema>;

export const ForecastHistorySchema = FreshnessSchema.extend({
  model_id: z.string(),
  symbol: z.string(),
  interval_level: z.number(),
  coverage: z.number(),
  points: z.array(ForecastHistoryPointSchema),
});
export type ForecastHistory = z.infer<typeof ForecastHistorySchema>;

export const MarketOverviewSchema = FreshnessSchema.extend({
  quotes: z.array(QuoteSchema),
  regime: RegimeSchema,
  regime_probability: z.number(),
  probability_up: z.number(),
  probability_down: z.number(),
  volatility: z.number(),
  risk_state: RiskStateSchema,
  risk_score: z.number(),
  model_consensus: z.number(),
  public_signal: PublicSignalSchema,
});
export type MarketOverview = z.infer<typeof MarketOverviewSchema>;

export const StockRowSchema = z.object({
  ticker: z.string(),
  price: z.number(),
  change_percent: z.number(),
  regime: RegimeSchema,
  probability_up: z.number(),
  volatility: z.number(),
  risk_state: RiskStateSchema,
  rank: z.number(),
});
export type StockRow = z.infer<typeof StockRowSchema>;

export const ConstituentsSchema = FreshnessSchema.extend({
  rows: z.array(StockRowSchema),
});
export type Constituents = z.infer<typeof ConstituentsSchema>;

export const RiskDashboardSchema = FreshnessSchema.extend({
  current_drawdown: z.number(),
  rolling_drawdown_60d: z.number(),
  volatility: z.number(),
  var_95: z.number().nullable(),
  es_95: z.number().nullable(),
  downside_probability: z.number(),
  risk_state: RiskStateSchema,
  mc_drawdown_distribution: z.array(
    z.object({ bucket: z.number(), probability: z.number() })
  ),
  mc_paths: z.number(),
  stress_scenarios: z.array(
    z.object({ id: z.string(), impact_percent: z.number() })
  ),
});
export type RiskDashboard = z.infer<typeof RiskDashboardSchema>;

export const EquityPointSchema = z.object({
  time: z.string(),
  equity: z.number(),
  benchmark: z.number(),
  drawdown: z.number(),
});
export type EquityPoint = z.infer<typeof EquityPointSchema>;

export const PerformanceSeriesSchema = FreshnessSchema.extend({
  strategy_slug: z.string(),
  result_type: z.enum([
    "backtest",
    "out_of_sample",
    "walk_forward",
    "paper_trading",
    "live",
  ]),
  points: z.array(EquityPointSchema),
  monthly_returns: z.array(
    z.object({ year: z.number(), month: z.number(), value: z.number() })
  ),
  rolling_volatility: z.array(z.object({ time: z.string(), value: z.number() })),
  rolling_sharpe: z.array(z.object({ time: z.string(), value: z.number() })),
  return_distribution: z.array(
    z.object({ bucket: z.number(), count: z.number() })
  ),
});
export type PerformanceSeries = z.infer<typeof PerformanceSeriesSchema>;

/** Metrics may legitimately be missing — null, never zero-filled (spec §10.4). */
export const StrategyMetricsSchema = FreshnessSchema.extend({
  strategy_slug: z.string(),
  metrics: z.object({
    totalReturn: z.number().nullable(),
    annualizedReturn: z.number().nullable(),
    volatility: z.number().nullable(),
    sharpe: z.number().nullable(),
    sortino: z.number().nullable(),
    maxDrawdown: z.number().nullable(),
    calmar: z.number().nullable(),
    winRate: z.number().nullable(),
    profitFactor: z.number().nullable(),
    turnover: z.number().nullable(),
    exposure: z.number().nullable(),
    trades: z.number().nullable(),
    transactionCost: z.number().nullable(),
    benchmarkReturn: z.number().nullable(),
  }),
});
export type StrategyMetrics = z.infer<typeof StrategyMetricsSchema>;

export const SimulationSchema = FreshnessSchema.extend({
  strategy_slug: z.string(),
  n_paths: z.number(),
  /** Percentile bands over time: p05/p25/p50/p75/p95 of cumulative return */
  band: z.array(
    z.object({
      time: z.string(),
      p05: z.number(),
      p25: z.number(),
      p50: z.number(),
      p75: z.number(),
      p95: z.number(),
    })
  ),
});
export type Simulation = z.infer<typeof SimulationSchema>;

export const SystemStatusSchema = z.object({
  generated_at: z.string(),
  services: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      status: z.enum(["operational", "degraded", "down"]),
    })
  ),
});
export type SystemStatus = z.infer<typeof SystemStatusSchema>;

export const DataFreshnessReportSchema = z.object({
  generated_at: z.string(),
  feeds: z.array(
    z.object({
      id: z.string(),
      symbol: z.string(),
      data_as_of: z.string(),
      is_stale: z.boolean(),
      delay_minutes: z.number(),
    })
  ),
});
export type DataFreshnessReport = z.infer<typeof DataFreshnessReportSchema>;

export const ModelStatusReportSchema = z.object({
  generated_at: z.string(),
  models: z.array(
    z.object({
      model_id: z.string(),
      status: z.enum(["active", "paper_trading", "experimental", "archived"]),
      last_run_at: z.string().nullable(),
      healthy: z.boolean(),
    })
  ),
});
export type ModelStatusReport = z.infer<typeof ModelStatusReportSchema>;

/** Contact form payload — shared by client form and API route. */
export const ContactPayloadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  organization: z.string().trim().max(200).optional().or(z.literal("")),
  inquiryType: z.enum([
    "investor_interest",
    "research_collaboration",
    "data_partnership",
    "technology_partnership",
    "general",
  ]),
  message: z.string().trim().min(10).max(5000),
  locale: z.enum(["vi", "en"]),
  consent: z.literal(true),
  /** Honeypot — must stay empty; bots fill it. */
  website: z.string().max(0).optional().or(z.literal("")),
});
export type ContactPayload = z.infer<typeof ContactPayloadSchema>;
