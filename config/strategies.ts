/**
 * Strategy/performance report catalogue. Each entry is one performance
 * report with a single, clearly-labeled result type (spec §10.1) —
 * result types are never blended into one equity curve.
 */

export type ResultType =
  | "backtest"
  | "out_of_sample"
  | "walk_forward"
  | "paper_trading"
  | "live";

type Localized = { vi: string; en: string };

export interface StrategyConfig {
  slug: string;
  name: string;
  resultType: ResultType;
  asset: string;
  timeframe: string;
  benchmark: string;
  periodStart: string; // ISO date
  periodEnd: string; // ISO date
  feesNote: Localized;
  slippageNote: Localized;
  splitNote: Localized;
  modelVersion: string;
  modelSlug?: string;
  /** Seed base so mock series are deterministic per strategy */
  seed: number;
  /** Annualized drift/vol used by the mock generator (illustrative only) */
  mockProfile: { drift: number; vol: number };
  summary: Localized;
}

export const STRATEGIES: StrategyConfig[] = [
  {
    slug: "vn30f1m-paper",
    name: "VN30F1M System — Paper Trading",
    resultType: "paper_trading",
    asset: "VN30F1M",
    timeframe: "M5 (intraday)",
    benchmark: "VN30",
    periodStart: "2026-01-05",
    periodEnd: "2026-07-17",
    feesNote: {
      vi: "Phí hai chiều theo biểu phí công ty chứng khoán, đã gồm thuế",
      en: "Round-trip broker fees including tax",
    },
    slippageNote: {
      vi: "Khớp theo giá thị trường ghi nhận, cộng 1 tick dự phòng",
      en: "Recorded market fills plus a 1-tick buffer",
    },
    splitNote: {
      vi: "Không áp dụng — vận hành mô phỏng thời gian thực",
      en: "Not applicable — simulated live operation",
    },
    modelVersion: "2.1.0",
    modelSlug: "vn30f1m-system",
    seed: 101,
    mockProfile: { drift: 0.14, vol: 0.16 },
    summary: {
      vi: "Vận hành mô phỏng thời gian thực của VN30F1M System từ tháng 1/2026.",
      en: "Simulated live operation of the VN30F1M System since January 2026.",
    },
  },
  {
    slug: "vn30f1m-walkforward",
    name: "VN30F1M System — Walk-forward",
    resultType: "walk_forward",
    asset: "VN30F1M",
    timeframe: "M5 (intraday)",
    benchmark: "VN30",
    periodStart: "2021-01-04",
    periodEnd: "2025-12-31",
    feesNote: {
      vi: "Mô phỏng phí hai chiều 0,08% giá trị hợp đồng",
      en: "Simulated round-trip fees of 0.08% of contract value",
    },
    slippageNote: {
      vi: "Mô phỏng slippage 1 tick mỗi chiều, tăng gấp đôi trong phiên biến động cao",
      en: "Simulated 1-tick slippage per side, doubled in high-volatility sessions",
    },
    splitNote: {
      vi: "Walk-forward: tối ưu trên 24 tháng, kiểm định 3 tháng kế tiếp, trượt liên tục",
      en: "Walk-forward: 24-month fit, next 3-month validation, rolled continuously",
    },
    modelVersion: "2.1.0",
    modelSlug: "vn30f1m-system",
    seed: 102,
    mockProfile: { drift: 0.18, vol: 0.17 },
    summary: {
      vi: "Kiểm định walk-forward 5 năm của VN30F1M System với chi phí giao dịch mô phỏng.",
      en: "Five-year walk-forward validation of the VN30F1M System with simulated costs.",
    },
  },
  {
    slug: "vnindex-timing",
    name: "VN-Index Regime Timing",
    resultType: "backtest",
    asset: "VNINDEX",
    timeframe: "1D",
    benchmark: "VN-Index",
    periodStart: "2018-01-02",
    periodEnd: "2025-12-31",
    feesNote: {
      vi: "Mô phỏng phí 0,15% mỗi lần tái cơ cấu",
      en: "Simulated 0.15% cost per rebalance",
    },
    slippageNote: {
      vi: "Khớp giá đóng cửa phiên kế tiếp",
      en: "Next-session close fills",
    },
    splitNote: {
      vi: "Train 2012–2017, kiểm định 2018–2025 (niêm phong)",
      en: "Trained 2012–2017, sealed validation 2018–2025",
    },
    modelVersion: "1.4.1",
    modelSlug: "regime-hmm",
    seed: 103,
    mockProfile: { drift: 0.11, vol: 0.13 },
    summary: {
      vi: "Chiến lược điều tiết tỷ trọng theo regime trên VN-Index — backtest có chi phí.",
      en: "A regime-based exposure strategy on the VN-Index — cost-aware backtest.",
    },
  },
  {
    slug: "vn30-systematic",
    name: "VN30 Systematic Long",
    resultType: "out_of_sample",
    asset: "VN30",
    timeframe: "1D",
    benchmark: "VN30",
    periodStart: "2023-01-03",
    periodEnd: "2025-12-31",
    feesNote: {
      vi: "Mô phỏng phí 0,15% mỗi giao dịch",
      en: "Simulated 0.15% per trade",
    },
    slippageNote: {
      vi: "Mô phỏng slippage 0,05%",
      en: "Simulated 0.05% slippage",
    },
    splitNote: {
      vi: "Train/validation đến 2022, out-of-sample 2023–2025",
      en: "Train/validation through 2022, out-of-sample 2023–2025",
    },
    modelVersion: "1.1.0",
    modelSlug: "vn30-equity-intelligence",
    seed: 104,
    mockProfile: { drift: 0.12, vol: 0.15 },
    summary: {
      vi: "Danh mục hệ thống trên rổ VN30 từ đầu ra xếp hạng — giai đoạn ngoài mẫu.",
      en: "A systematic VN30 portfolio built from ranking outputs — out-of-sample period.",
    },
  },
];

export const getStrategy = (slug: string) =>
  STRATEGIES.find((s) => s.slug === slug);

export const strategyCount = () => STRATEGIES.length;
