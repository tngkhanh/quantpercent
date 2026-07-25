/**
 * Performance reports published on /performance.
 *
 * Every entry is ONE evaluation run with a single, clearly-labeled result
 * type (spec §10.1) — result types are never blended. The numbers behind
 * these reports are real research output extracted from the Model-Modus
 * project into `config/performance/*.json`; nothing here is simulated for
 * display purposes.
 */

export type ResultType =
  | "backtest"
  | "out_of_sample"
  | "walk_forward"
  | "paper_trading"
  | "live";

/** Which extracted dataset backs the report. */
export type ReportDataset = "validation" | "walkForward" | "multiseed";

type Localized = { vi: string; en: string };
type LocalizedList = { vi: string[]; en: string[] };

export interface StrategyConfig {
  slug: string;
  name: Localized;
  /** Model whose validation this report is. */
  systemSlug: string;
  dataset: ReportDataset;
  resultType: ResultType;
  asset: string;
  timeframe: string;
  /** Benchmark series was not exported with the runs — stated, not invented. */
  benchmark: Localized;
  periodStart: string;
  periodEnd: string;
  feesNote: Localized;
  slippageNote: Localized;
  splitNote: Localized;
  modelVersion: string;
  /** Code revision that produced the numbers — see caveats. */
  codeVersion: string;
  seedNote: Localized;
  summary: Localized;
  /** Scope limits shown at the top of the detail page (spec §14). */
  caveats: LocalizedList;
}

/** Shared caveats — every published run predates the 2026-07-04 fill fix. */
const COMMON_CAVEATS: LocalizedList = {
  vi: [
    "Kết quả mô phỏng, không phải giao dịch thật. Quant Percent chưa vận hành paper trading hay giao dịch thực cho hệ thống này.",
    "Số liệu được tạo trước bản sửa mô phỏng khớp lệnh ngày 04/07/2026 (khớp tại giá mở cửa khi giá nhảy qua mức dừng lỗ, và trailing tính bảo thủ theo nến trước). Nhóm nghiên cứu ghi nhận mọi kết quả trước mốc này lạc quan hơn thực tế; toàn bộ báo cáo sẽ được chạy lại và công bố lại.",
    "Lợi nhuận gốc chưa trừ chi phí giao dịch. Độ nhạy theo chi phí được đo riêng ở báo cáo đa hạt giống.",
    "Tỷ lệ phần trăm quy trên vốn danh nghĩa 1.000 điểm chỉ số (tương đương 100.000.000 VND, mệnh giá 100.000 VND/điểm); drawdown tính trên đỉnh vốn.",
  ],
  en: [
    "Simulated results, not live trading. Quant Percent has not run paper trading or live trading for this system.",
    "These numbers predate the 4 July 2026 execution-fill correction (fills at the open when price gaps through a stop, and conservative trailing based on the prior bar). The research team records every pre-fix result as more optimistic than reality; all reports will be re-run and restated.",
    "Headline profit is gross of transaction costs. Cost sensitivity is measured separately in the multi-seed report.",
    "Percentages are stated against a notional of 1,000 index points (100,000,000 VND at 100,000 VND per point); drawdown is measured against the running equity peak.",
  ],
};

function withCommon(extra: LocalizedList): LocalizedList {
  return {
    vi: [...extra.vi, ...COMMON_CAVEATS.vi],
    en: [...extra.en, ...COMMON_CAVEATS.en],
  };
}

export const STRATEGIES: StrategyConfig[] = [
  {
    slug: "vn30f1m-validation-2024",
    name: {
      vi: "Model Modus — Kiểm định 2024",
      en: "Model Modus — 2024 Validation",
    },
    systemSlug: "model-modus",
    dataset: "validation",
    resultType: "out_of_sample",
    asset: "VN30F1M",
    timeframe: "M5",
    benchmark: {
      vi: "Không có — chuỗi benchmark chưa được xuất cùng lần chạy",
      en: "None — no benchmark series was exported with this run",
    },
    periodStart: "2024-01-02",
    periodEnd: "2024-12-31",
    feesNote: {
      vi: "Chưa trừ phí giao dịch (cấu hình tham chiếu: phí + thuế 0,4 điểm/vòng lệnh)",
      en: "Gross of fees (reference config: 0.4 points fee + tax per round trip)",
    },
    slippageNote: {
      vi: "Chưa trừ trượt giá (cấu hình tham chiếu: 0,2 điểm mỗi chiều)",
      en: "Gross of slippage (reference config: 0.2 points per side)",
    },
    splitNote: {
      vi: "Huấn luyện 2018–2023, năm 2024 niêm phong hoàn toàn khỏi quá trình huấn luyện và tinh chỉnh",
      en: "Trained on 2018–2023; 2024 sealed from both training and tuning",
    },
    modelVersion: "brain-2026-07-02",
    codeVersion: "pre-2026-07-04",
    seedNote: { vi: "Một hạt giống", en: "Single seed" },
    summary: {
      vi: "Năm kiểm định ngoài mẫu đầu tiên của Model Modus, chạy trên dữ liệu chưa từng được dùng để huấn luyện hay tinh chỉnh.",
      en: "Model Modus's first out-of-sample validation year, run on data never used for training or tuning.",
    },
    caveats: withCommon({
      vi: ["Kết quả của một hạt giống duy nhất — chưa phản ánh độ phân tán giữa các lần khởi tạo."],
      en: ["A single-seed result — it does not capture dispersion across initialisations."],
    }),
  },
  {
    slug: "vn30f1m-walk-forward",
    name: {
      vi: "Model Modus — Walk-forward 2024–2026",
      en: "Model Modus — Walk-forward 2024–2026",
    },
    systemSlug: "model-modus",
    dataset: "walkForward",
    resultType: "walk_forward",
    asset: "VN30F1M",
    timeframe: "M5",
    benchmark: {
      vi: "Không có — chuỗi benchmark chưa được xuất cùng lần chạy",
      en: "None — no benchmark series was exported with this run",
    },
    periodStart: "2024-01-02",
    periodEnd: "2026-06-30",
    feesNote: {
      vi: "Chưa trừ phí giao dịch (cấu hình tham chiếu: phí + thuế 0,4 điểm/vòng lệnh)",
      en: "Gross of fees (reference config: 0.4 points fee + tax per round trip)",
    },
    slippageNote: {
      vi: "Chưa trừ trượt giá (cấu hình tham chiếu: 0,2 điểm mỗi chiều)",
      en: "Gross of slippage (reference config: 0.2 points per side)",
    },
    splitNote: {
      vi: "Walk-forward neo gốc: mỗi fold huấn luyện lại từ 2018 đến năm liền trước rồi kiểm định trên năm kế tiếp (2024, 2025, 2026); mô hình nhận diện trạng thái và biến động cũng khớp lại theo mốc từng fold",
      en: "Anchored walk-forward: each fold retrains from 2018 up to the prior year, then tests the next year (2024, 2025, 2026); regime and volatility models are refit at each fold cutoff",
    },
    modelVersion: "brain-2026-07-02",
    codeVersion: "pre-2026-07-04",
    seedNote: { vi: "Một hạt giống (100)", en: "Single seed (100)" },
    summary: {
      vi: "Kiểm định trượt theo thời gian trên ba năm liên tiếp, mỗi năm được đánh giá bằng mô hình chỉ biết dữ liệu trước đó.",
      en: "Rolling-in-time validation across three consecutive years, each evaluated by a model that only saw earlier data.",
    },
    caveats: withCommon({
      vi: [
        "Fold 2026 chỉ có dữ liệu nửa năm (đến 30/06/2026) với 13 lệnh và kết quả âm — quá ít để kết luận.",
        "Kết quả gộp ba fold chịu ảnh hưởng lớn từ năm 2025; không nên đọc như hiệu suất kỳ vọng hằng năm.",
      ],
      en: [
        "The 2026 fold covers only half a year (through 30 June 2026) with 13 trades and a negative result — far too few to conclude anything.",
        "The combined figure is dominated by 2025; it should not be read as an expected annual return.",
      ],
    }),
  },
  {
    slug: "vn30f1m-multiseed-test",
    name: {
      vi: "Model Modus — Test 2025–2026 (50 hạt giống)",
      en: "Model Modus — 2025–2026 Test (50 seeds)",
    },
    systemSlug: "model-modus",
    dataset: "multiseed",
    resultType: "backtest",
    asset: "VN30F1M",
    timeframe: "M5",
    benchmark: {
      vi: "Không có — chuỗi benchmark chưa được xuất cùng lần chạy",
      en: "None — no benchmark series was exported with this run",
    },
    periodStart: "2025-01-02",
    periodEnd: "2026-06-30",
    feesNote: {
      vi: "Kết quả gốc chưa trừ phí; bảng độ nhạy đo ở các mức 0,0–0,5 điểm/lệnh",
      en: "Headline figures are gross of fees; the sensitivity table covers 0.0–0.5 points per trade",
    },
    slippageNote: {
      vi: "Trượt giá gộp chung trong bảng độ nhạy chi phí",
      en: "Slippage is folded into the same cost-sensitivity table",
    },
    splitNote: {
      vi: "Huấn luyện 2018–2024; bộ test 2025–2026 được mở đúng một lần sau khi mô hình đã đóng băng ngày 02/07/2026",
      en: "Trained on 2018–2024; the 2025–2026 test set was opened exactly once after the model was frozen on 2 July 2026",
    },
    modelVersion: "brain-2026-07-02",
    codeVersion: "pre-2026-07-04",
    seedNote: { vi: "50 hạt giống", en: "50 seeds" },
    summary: {
      vi: "Phân phối kết quả qua 50 hạt giống khởi tạo trên bộ test niêm phong, kèm khoảng tin cậy bootstrap và độ nhạy theo chi phí giao dịch.",
      en: "The distribution of outcomes across 50 initialisation seeds on the sealed test set, with bootstrap confidence intervals and transaction-cost sensitivity.",
    },
    caveats: withCommon({
      vi: [
        "Bộ test chỉ được mở một lần; mọi lần đọc thêm sẽ làm mất tính niêm phong của nó.",
        "Hướng giao dịch không ổn định giữa các hạt giống: 45/50 hạt thiên về vị thế mua, 5/50 thiên về bán — nhóm nghiên cứu đang xử lý bằng hướng tổ hợp nhiều hạt giống.",
        "Giai đoạn đánh giá chỉ dài 1,4 năm và bao gồm nửa năm 2026 khuyết dữ liệu.",
      ],
      en: [
        "The test set was opened once; every additional look erodes its sealed status.",
        "Trade direction is unstable across seeds: 45 of 50 lean long and 5 lean short — the research team is addressing this with a multi-seed ensemble.",
        "The evaluation window is only 1.4 years and includes a half-complete 2026.",
      ],
    }),
  },
];

export const getStrategy = (slug: string) =>
  STRATEGIES.find((s) => s.slug === slug);

/** Every published validation run of one model. */
export const strategiesForSystem = (systemSlug: string) =>
  STRATEGIES.filter((s) => s.systemSlug === systemSlug);

export const strategyCount = () => STRATEGIES.length;

/** Report shown on the home page and the VN30F1M market tab. */
export const FEATURED_STRATEGY = "vn30f1m-walk-forward";
