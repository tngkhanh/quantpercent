import { getStrategy, type StrategyConfig } from "@/config/strategies";
import type {
  EquityPoint,
  PerformanceSeries,
  Simulation,
  StrategyMetrics,
} from "@/lib/api/types";
import { gaussian, hashSeed, mulberry32 } from "@/lib/mock/seeded-random";
import { freshness, type MockState } from "@/lib/mock/market";

/** Illustrative performance series — deterministic per strategy config. */

function tradingDaysBetween(startIso: string, endIso: string): Date[] {
  const days: Date[] = [];
  const d = new Date(startIso);
  const end = new Date(endIso);
  while (d <= end) {
    if (d.getDay() !== 0 && d.getDay() !== 6) days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

interface RawSeries {
  days: Date[];
  strategyReturns: number[];
  benchmarkReturns: number[];
}

function rawSeries(cfg: StrategyConfig): RawSeries {
  const days = tradingDaysBetween(cfg.periodStart, cfg.periodEnd);
  const rng = mulberry32(hashSeed("perf", cfg.slug, cfg.seed));
  const brng = mulberry32(hashSeed("bench", cfg.slug, cfg.seed));
  const dailyDrift = cfg.mockProfile.drift / 252;
  const dailyVol = cfg.mockProfile.vol / Math.sqrt(252);
  const strategyReturns: number[] = [];
  const benchmarkReturns: number[] = [];
  for (let i = 0; i < days.length; i++) {
    const shared = gaussian(brng);
    benchmarkReturns.push(0.08 / 252 + shared * (0.15 / Math.sqrt(252)));
    strategyReturns.push(
      dailyDrift + (shared * 0.35 + gaussian(rng) * 0.94) * dailyVol
    );
  }
  return { days, strategyReturns, benchmarkReturns };
}

function equityPoints(raw: RawSeries): EquityPoint[] {
  let eq = 1;
  let bench = 1;
  let peak = 1;
  return raw.days.map((day, i) => {
    eq *= 1 + raw.strategyReturns[i];
    bench *= 1 + raw.benchmarkReturns[i];
    peak = Math.max(peak, eq);
    return {
      time: day.toISOString().slice(0, 10),
      equity: round4(eq),
      benchmark: round4(bench),
      drawdown: round4(eq / peak - 1),
    };
  });
}

export function getPerformanceSeries(
  slug: string,
  state: MockState = "ok"
): PerformanceSeries | null {
  const cfg = getStrategy(slug);
  if (!cfg) return null;
  if (state === "empty") {
    return {
      ...freshness(state),
      strategy_slug: slug,
      result_type: cfg.resultType,
      points: [],
      monthly_returns: [],
      rolling_volatility: [],
      rolling_sharpe: [],
      return_distribution: [],
    };
  }
  const raw = rawSeries(cfg);
  const points = equityPoints(raw);

  // Monthly returns
  const monthly: { year: number; month: number; value: number }[] = [];
  let mStart = 1;
  for (let i = 0; i < points.length; i++) {
    const d = new Date(points[i].time);
    const next = points[i + 1] ? new Date(points[i + 1].time) : null;
    if (!next || next.getMonth() !== d.getMonth()) {
      monthly.push({
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        value: round4(points[i].equity / mStart - 1),
      });
      mStart = points[i].equity;
    }
  }

  // Rolling volatility (60d) and Sharpe (252d), sampled to keep payloads lean
  const rolling_volatility: { time: string; value: number }[] = [];
  const rolling_sharpe: { time: string; value: number }[] = [];
  const step = Math.max(1, Math.floor(points.length / 400));
  for (let i = 60; i < points.length; i += step) {
    const window = raw.strategyReturns.slice(i - 60, i);
    rolling_volatility.push({
      time: points[i].time,
      value: round4(stdev(window) * Math.sqrt(252)),
    });
    if (i >= 252) {
      const w = raw.strategyReturns.slice(i - 252, i);
      const vol = stdev(w) * Math.sqrt(252);
      rolling_sharpe.push({
        time: points[i].time,
        value: vol > 0 ? round2((mean(w) * 252) / vol) : 0,
      });
    }
  }

  // Daily return histogram
  const buckets = new Map<number, number>();
  for (const r of raw.strategyReturns) {
    const b = Math.round(r * 400) / 4; // 0.25% buckets, in percent
    buckets.set(b, (buckets.get(b) ?? 0) + 1);
  }
  const return_distribution = [...buckets.entries()]
    .map(([bucket, count]) => ({ bucket, count }))
    .sort((a, b) => a.bucket - b.bucket);

  return {
    ...freshness(state),
    strategy_slug: slug,
    result_type: cfg.resultType,
    points,
    monthly_returns: monthly,
    rolling_volatility,
    rolling_sharpe,
    return_distribution,
  };
}

export function getStrategyMetrics(
  slug: string,
  state: MockState = "ok"
): StrategyMetrics | null {
  const cfg = getStrategy(slug);
  if (!cfg) return null;
  const raw = rawSeries(cfg);
  const points = equityPoints(raw);
  const total = points[points.length - 1].equity - 1;
  const years = points.length / 252;
  const ann = Math.pow(1 + total, 1 / years) - 1;
  const vol = stdev(raw.strategyReturns) * Math.sqrt(252);
  const downside = stdev(raw.strategyReturns.filter((r) => r < 0)) * Math.sqrt(252);
  const maxDd = Math.min(...points.map((p) => p.drawdown));
  const wins = raw.strategyReturns.filter((r) => r > 0);
  const losses = raw.strategyReturns.filter((r) => r < 0);
  const grossWin = wins.reduce((a, b) => a + b, 0);
  const grossLoss = Math.abs(losses.reduce((a, b) => a + b, 0));
  const benchTotal = points[points.length - 1].benchmark - 1;
  const rng = mulberry32(hashSeed("meta", cfg.slug));
  const isIntraday = cfg.timeframe.startsWith("M5");

  return {
    ...freshness(state),
    strategy_slug: slug,
    metrics: {
      totalReturn: round4(total),
      annualizedReturn: round4(ann),
      volatility: round4(vol),
      sharpe: vol > 0 ? round2((mean(raw.strategyReturns) * 252) / vol) : null,
      sortino: downside > 0 ? round2((mean(raw.strategyReturns) * 252) / downside) : null,
      maxDrawdown: round4(maxDd),
      calmar: maxDd < 0 ? round2(ann / Math.abs(maxDd)) : null,
      winRate: round4(wins.length / raw.strategyReturns.length),
      profitFactor: grossLoss > 0 ? round2(grossWin / grossLoss) : null,
      // Not every metric is available for every report type — keep null,
      // never zero-fill (spec §10.4)
      turnover: isIntraday ? round2(20 + rng() * 25) : null,
      exposure: round4(0.45 + rng() * 0.35),
      trades: isIntraday ? Math.round(raw.days.length * (0.9 + rng() * 0.6)) : null,
      transactionCost: isIntraday ? round4(0.01 + rng() * 0.01) : null,
      benchmarkReturn: round4(benchTotal),
    },
  };
}

export function getSimulation(
  slug: string,
  state: MockState = "ok"
): Simulation | null {
  const cfg = getStrategy(slug);
  if (!cfg) return null;
  if (state === "empty") {
    return { ...freshness(state), strategy_slug: slug, n_paths: 0, band: [] };
  }
  const raw = rawSeries(cfg);
  const rng = mulberry32(hashSeed("mc", cfg.slug));
  const horizon = 250;
  const nPaths = 2000;
  // Bootstrap terminal paths, tracked at weekly checkpoints
  const checkpoints = Array.from({ length: 50 }, (_, i) => (i + 1) * 5);
  const values: number[][] = checkpoints.map(() => []);
  for (let p = 0; p < nPaths; p++) {
    let eq = 1;
    let ci = 0;
    for (let d = 1; d <= horizon; d++) {
      const r =
        raw.strategyReturns[Math.floor(rng() * raw.strategyReturns.length)];
      eq *= 1 + r;
      if (ci < checkpoints.length && d === checkpoints[ci]) {
        values[ci].push(eq);
        ci++;
      }
    }
  }
  const start = new Date(freshness().data_as_of);
  const band = checkpoints.map((day, i) => {
    const sorted = values[i].sort((a, b) => a - b);
    const q = (p: number) => round4(sorted[Math.floor(p * sorted.length)] - 1);
    const t = new Date(start);
    t.setDate(t.getDate() + Math.round(day * 1.4)); // trading → calendar days
    return {
      time: t.toISOString().slice(0, 10),
      p05: q(0.05),
      p25: q(0.25),
      p50: q(0.5),
      p75: q(0.75),
      p95: q(0.95),
    };
  });
  return { ...freshness(state), strategy_slug: slug, n_paths: nPaths, band };
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const stdev = (xs: number[]) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
};
const round2 = (n: number) => Math.round(n * 100) / 100;
const round4 = (n: number) => Math.round(n * 10000) / 10000;
