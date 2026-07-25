/**
 * Model catalogue (spec §24) — models are added/hidden here, never
 * hard-coded in components. Localized copy lives alongside metadata so a
 * new model is a single entry in this file.
 */

export type ModelCategory =
  | "forecasting"
  | "regime"
  | "trading_system"
  | "ranking"
  | "volatility"
  | "risk";

export type ModelStatus = "active" | "paper_trading" | "experimental" | "archived";

type Localized = { vi: string; en: string };
type LocalizedList = { vi: string[]; en: string[] };

export interface ModelConfig {
  slug: string;
  name: string;
  code: string;
  markets: string[];
  category: ModelCategory;
  status: ModelStatus;
  visibility: "public" | "hidden";
  /**
   * Who can open the model's outputs. Set "members" to require sign-in —
   * the card is blurred behind a lock and the detail page is gated.
   * This is the single switch for deciding which models stay previewable.
   */
  access: "public" | "members";
  featured: boolean;
  version: string;
  horizons: number[];
  show_performance: boolean;
  show_forecast: boolean;
  show_internal_signal: false; // never true — internal signals are not published
  strategySlug?: string;
  tagline: Localized;
  keyOutput: Localized;
  /**
   * Layer-level architecture for flagship systems. Names the techniques
   * used, never the parameters, weights or entry logic (spec §9.2).
   */
  architecture?: { title: Localized; text: Localized }[];
  description: {
    objective: Localized;
    intuition: Localized;
    modelType: Localized;
    validation: Localized;
    outputs: LocalizedList;
    limitations: LocalizedList;
  };
}

export const MODELS: ModelConfig[] = [
  {
    slug: "raemf-mc",
    name: "RAEMF-MC",
    code: "QP-F01",
    markets: ["VNINDEX"],
    category: "forecasting",
    status: "active",
    visibility: "public",
    access: "public",
    featured: true,
    version: "1.2.0",
    horizons: [1, 5, 10, 20],
    show_performance: false,
    show_forecast: true,
    show_internal_signal: false,
    tagline: {
      vi: "Dự báo đa chân trời nhận biết regime, kiểm định bằng Monte Carlo.",
      en: "Regime-aware explainable multi-horizon forecasting with Monte Carlo.",
    },
    keyOutput: {
      vi: "Dự báo VN-Index 1–20 ngày kèm khoảng tin cậy",
      en: "VN-Index 1–20 day forecasts with confidence intervals",
    },
    description: {
      objective: {
        vi: "Dự báo VN-Index trên nhiều chân trời (1, 5, 10, 20 ngày) kèm xác suất regime, khoảng dự báo và mô phỏng rủi ro.",
        en: "Forecast the VN-Index across multiple horizons (1, 5, 10, 20 days) with regime probabilities, forecast intervals and risk simulation.",
      },
      intuition: {
        vi: "Hành vi thị trường thay đổi theo trạng thái. Một mô hình biết mình đang ở regime nào sẽ dự báo tốt hơn một mô hình coi mọi giai đoạn như nhau.",
        en: "Market behavior changes with its state. A model that knows which regime it is in forecasts better than one that treats all periods alike.",
      },
      modelType: {
        vi: "Tổ hợp mô hình chuỗi thời gian có điều kiện regime, kết hợp mô phỏng Monte Carlo cho phân phối kết quả.",
        en: "An ensemble of regime-conditioned time-series models combined with Monte Carlo simulation of outcome distributions.",
      },
      validation: {
        vi: "Walk-forward theo thời gian, kiểm định ngoài mẫu niêm phong, đánh giá coverage của khoảng dự báo và so sánh benchmark naive.",
        en: "Walk-forward in time, sealed out-of-sample validation, forecast-interval coverage evaluation and naive-benchmark comparison.",
      },
      outputs: {
        vi: ["Dự báo trung tâm theo chân trời", "Khoảng dự báo 95%", "Xác suất tăng/giảm", "Xác suất regime", "Biến động dự báo"],
        en: ["Central forecast per horizon", "95% forecast intervals", "Up/down probabilities", "Regime probabilities", "Forecast volatility"],
      },
      limitations: {
        vi: ["Không dự báo được cú sốc ngoại sinh", "Độ chính xác giảm ở chân trời dài", "Phụ thuộc chất lượng dữ liệu đầu vào"],
        en: ["Cannot anticipate exogenous shocks", "Accuracy degrades at longer horizons", "Dependent on input data quality"],
      },
    },
  },
  {
    slug: "rarf-fhe",
    name: "RARF-FHE",
    code: "QP-F02",
    markets: ["VNINDEX", "VN30"],
    category: "forecasting",
    status: "active",
    visibility: "public",
    access: "public",
    featured: true,
    version: "1.0.3",
    horizons: [1, 5, 10],
    show_performance: false,
    show_forecast: true,
    show_internal_signal: false,
    tagline: {
      vi: "Random forest nhận biết regime với khả năng giải thích theo đặc trưng và chân trời.",
      en: "Regime-aware random forest with feature and horizon explainability.",
    },
    keyOutput: {
      vi: "Dự báo có giải thích cho VN-Index và VN30",
      en: "Explainable forecasts for VN-Index and VN30",
    },
    description: {
      objective: {
        vi: "Dự báo thị trường theo chân trời với trọng tâm là khả năng giải thích: đặc trưng nào đang dẫn dắt dự báo và độ bất định đi kèm.",
        en: "Horizon-based market forecasting focused on explainability: which factors drive the forecast and with what uncertainty.",
      },
      intuition: {
        vi: "Một dự báo chỉ hữu ích khi hiểu được vì sao nó ra như vậy. Cây quyết định tổ hợp cho phép đo đóng góp của từng nhóm đặc trưng.",
        en: "A forecast is only useful when you understand why it says what it says. Tree ensembles let us measure each factor group's contribution.",
      },
      modelType: {
        vi: "Random forest điều kiện theo regime với phân rã đóng góp đặc trưng và ước lượng bất định.",
        en: "Regime-conditioned random forest with feature-contribution decomposition and uncertainty estimation.",
      },
      validation: {
        vi: "Time-series split, expanding window, kiểm tra ổn định đặc trưng giữa các giai đoạn.",
        en: "Time-series splits, expanding windows, and feature-stability checks across periods.",
      },
      outputs: {
        vi: ["Dự báo theo chân trời", "Nhóm đặc trưng dẫn dắt", "Đánh giá bất định", "Trạng thái regime"],
        en: ["Per-horizon forecasts", "Leading factor groups", "Uncertainty assessment", "Regime state"],
      },
      limitations: {
        vi: ["Giải thích ở mức nhóm đặc trưng, không phải quan hệ nhân quả", "Nhạy với thay đổi cấu trúc thị trường"],
        en: ["Explanations are at factor-group level, not causal", "Sensitive to structural market changes"],
      },
    },
  },
  {
    slug: "model-modus",
    name: "Model Modus",
    code: "QP-T01",
    markets: ["VN30F1M"],
    category: "trading_system",
    // Frozen and validated, but not yet in paper trading — the research
    // project still has open validation gates before deployment.
    status: "experimental",
    visibility: "public",
    access: "public",
    featured: true,
    version: "2.1.0",
    horizons: [1],
    show_performance: true,
    show_forecast: false,
    show_internal_signal: false,
    strategySlug: "vn30f1m-walk-forward",
    tagline: {
      vi: "Hệ thống giao dịch định lượng cho hợp đồng tương lai VN30F1M, vận hành bởi mô hình học tăng cường sâu.",
      en: "A quantitative trading system for VN30F1M index futures, driven by deep reinforcement learning.",
    },
    keyOutput: {
      vi: "Hiệu suất tổng hợp qua ba lần kiểm định độc lập",
      en: "Aggregate performance across three independent validation runs",
    },
    description: {
      objective: {
        vi: "Giao dịch có hệ thống hợp đồng tương lai VN30F1M trong ngày với quản trị rủi ro thích ứng.",
        en: "Systematic intraday trading of VN30F1M futures with adaptive risk management.",
      },
      intuition: {
        vi: "Phái sinh thanh khoản cao là nơi kỷ luật thuật toán có lợi thế rõ nhất so với quyết định cảm tính.",
        en: "Liquid derivatives are where algorithmic discipline holds its clearest edge over discretionary decisions.",
      },
      modelType: {
        vi: "Hệ thống giao dịch định lượng nhiều lớp: tín hiệu, nhận diện trạng thái và quản trị rủi ro. Chi tiết kiến trúc không được công khai.",
        en: "A multi-layer quantitative trading system: signals, state detection and risk management. Architecture details are not disclosed.",
      },
      validation: {
        vi: "Kiểm định ngoài mẫu trên năm niêm phong, walk-forward theo từng năm, chạy đa hạt giống với khoảng tin cậy bootstrap, và mô phỏng khớp lệnh sát thực tế (giá nhảy qua mức dừng, phiên ATC, ngày đáo hạn, chi phí giao dịch).",
        en: "Out-of-sample validation on a sealed year, year-by-year walk-forward, multi-seed runs with bootstrap confidence intervals, and realistic execution simulation (gaps through stops, ATC sessions, expiry days, transaction costs).",
      },
      outputs: {
        vi: ["Equity curve tổng hợp", "Drawdown", "Phân phối lợi nhuận từng lệnh", "Chỉ tiêu rủi ro", "Độ nhạy theo chi phí giao dịch"],
        en: ["Aggregate equity curve", "Drawdown", "Per-trade profit distribution", "Risk metrics", "Transaction-cost sensitivity"],
      },
      limitations: {
        vi: [
          "Không công khai tín hiệu vào lệnh, vị thế hiện tại, tham số hay logic chiến lược",
          "Chưa vận hành paper trading hoặc giao dịch thực — mọi kết quả đều là mô phỏng",
          "Hướng giao dịch chưa ổn định giữa các hạt giống khởi tạo; đang xử lý bằng hướng tổ hợp nhiều hạt giống",
        ],
        en: [
          "Entry signals, current positions, parameters and strategy logic are not published",
          "No paper trading or live trading yet — every result is simulated",
          "Trade direction is not yet stable across initialisation seeds; being addressed with a multi-seed ensemble",
        ],
      },
    },
    architecture: [
      {
        title: { vi: "Tầng tín hiệu", en: "Signal layer" },
        text: {
          vi: "Ba hệ thống tín hiệu độc lập, mỗi hệ nhìn thị trường qua một lăng kính riêng — chu kỳ, xu hướng và động lượng — cung cấp góc nhìn đa chiều cho mô hình trung tâm.",
          en: "Three independent signal systems, each viewing the market through its own lens — cycle, trend and momentum — giving the central model a multi-angle view.",
        },
      },
      {
        title: { vi: "Bộ não quyết định", en: "Decision core" },
        text: {
          vi: "Mạng LSTM ghi nhớ 255 nến M5 gần nhất (khoảng một tuần giao dịch), kết hợp học tăng cường PPO để quyết định vào lệnh và thoát lệnh theo mức độ tự tin — không phải quyết định nhị phân.",
          en: "An LSTM network remembering the last 255 M5 bars (about one trading week), combined with PPO reinforcement learning to size entry and exit decisions by confidence rather than as binary calls.",
        },
      },
      {
        title: { vi: "Nhận diện trạng thái thị trường", en: "Market regime detection" },
        text: {
          vi: "Mô hình Hidden Markov phân loại thị trường theo thời gian thực thành bốn trạng thái — dòng tiền tăng, dòng tiền giảm, đi ngang, hỗn loạn — với hai mô hình riêng cho phiên sáng và phiên chiều.",
          en: "A Hidden Markov model classifies the market in real time into four states — bullish flow, bearish flow, sideways and chaotic — with separate models for the morning and afternoon sessions.",
        },
      },
      {
        title: { vi: "Quản trị rủi ro thích ứng", en: "Adaptive risk management" },
        text: {
          vi: "Dừng lỗ và trailing stop tự co giãn theo biến động dự báo (GARCH), được quét ở độ phân giải từng phút thay vì mỗi nến năm phút — bám sát cách sàn theo dõi lệnh trong thực tế.",
          en: "Stop-loss and trailing stops flex with forecast volatility (GARCH) and are scanned at one-minute resolution rather than once per five-minute bar — matching how an exchange tracks stops in practice.",
        },
      },
      {
        title: { vi: "Mô phỏng sát thực tế", en: "Faithful execution simulation" },
        text: {
          vi: "Khớp lệnh tại giá thực khi thị trường nhảy qua mức dừng, lệnh rơi vào phiên ATC được đẩy sang giá mở cửa hôm sau, tất toán bắt buộc ngày đáo hạn, và tính chi phí giao dịch.",
          en: "Fills at the real price when the market gaps through a stop, orders landing in the ATC session deferred to the next day's open, forced settlement on expiry days, and transaction costs applied.",
        },
      },
      {
        title: { vi: "Kỷ luật chống rò rỉ dữ liệu", en: "Anti-leakage discipline" },
        text: {
          vi: "Mọi thành phần có học từ dữ liệu chỉ được thấy dữ liệu trước mốc huấn luyện. Bộ kiểm định và bộ test được niêm phong, không dùng để tinh chỉnh; bộ test chỉ mở đúng một lần.",
          en: "Every component that learns from data sees only data before the training cutoff. Validation and test sets are sealed off from tuning; the test set is opened exactly once.",
        },
      },
    ],
  },
  {
    slug: "vn30-equity-intelligence",
    name: "VN30 Equity Intelligence",
    code: "QP-R01",
    markets: ["VN30"],
    category: "ranking",
    status: "active",
    visibility: "public",
    access: "public",
    featured: true,
    version: "1.1.0",
    horizons: [5, 20],
    show_performance: false,
    show_forecast: true,
    show_internal_signal: false,
    tagline: {
      vi: "Hệ thống phân tích và xếp hạng cổ phiếu VN30.",
      en: "An analytics and ranking system for VN30 stocks.",
    },
    keyOutput: {
      vi: "Ranking, risk score và trạng thái kỹ thuật cho 30 cổ phiếu",
      en: "Ranking, risk scores and technical state for 30 stocks",
    },
    description: {
      objective: {
        vi: "Xếp hạng tương đối các cổ phiếu VN30 theo tổ hợp định giá, trạng thái kỹ thuật, rủi ro và regime ngành.",
        en: "Relative ranking of VN30 stocks by a composite of valuation, technical state, risk and sector regime.",
      },
      intuition: {
        vi: "So sánh tương đối trong một rổ đồng nhất ổn định hơn dự báo tuyệt đối từng mã riêng lẻ.",
        en: "Relative comparison within a homogeneous basket is more stable than absolute forecasts of individual names.",
      },
      modelType: {
        vi: "Mô hình xếp hạng đa yếu tố với chuẩn hóa cross-sectional và điều chỉnh theo regime.",
        en: "A multi-factor ranking model with cross-sectional normalization and regime adjustment.",
      },
      validation: {
        vi: "Đánh giá rank stability, thông tin dự báo tương đối (IC) ngoài mẫu theo thời gian.",
        en: "Rank-stability evaluation and out-of-sample relative information coefficients over time.",
      },
      outputs: {
        vi: ["Ranking hàng ngày", "Mức định giá tương đối", "Trạng thái kỹ thuật", "Risk score", "Regime ngành"],
        en: ["Daily rankings", "Relative valuation", "Technical state", "Risk score", "Sector regime"],
      },
      limitations: {
        vi: ["Ranking là tương đối, không phải khuyến nghị mua bán", "Chỉ phủ rổ VN30"],
        en: ["Rankings are relative, not trade recommendations", "Coverage limited to the VN30 basket"],
      },
    },
  },
  {
    slug: "regime-hmm",
    name: "Regime HMM",
    code: "QP-S01",
    markets: ["VNINDEX", "VN30", "VN30F1M"],
    category: "regime",
    status: "active",
    visibility: "public",
    access: "members",
    featured: false,
    version: "1.4.1",
    horizons: [1],
    show_performance: false,
    show_forecast: true,
    show_internal_signal: false,
    tagline: {
      vi: "Nhận diện trạng thái thị trường theo thời gian thực bằng Hidden Markov.",
      en: "Real-time market state detection with Hidden Markov models.",
    },
    keyOutput: {
      vi: "Xác suất regime cho các chỉ số chính",
      en: "Regime probabilities for the main indices",
    },
    description: {
      objective: {
        vi: "Phân loại thị trường thành các trạng thái thống kê (tăng, giảm, đi ngang, hỗn loạn) kèm xác suất chuyển pha.",
        en: "Classify the market into statistical states (bullish, bearish, sideways, turbulent) with transition probabilities.",
      },
      intuition: {
        vi: "Các mô hình khác cần biết bối cảnh trước khi hành động — regime là lớp bối cảnh đó.",
        en: "Other models need context before acting — regimes are that context layer.",
      },
      modelType: {
        vi: "Hidden Markov model trên đặc trưng lợi suất và biến động.",
        en: "Hidden Markov model over return and volatility features.",
      },
      validation: {
        vi: "Đánh giá độ ổn định phân loại, độ trễ nhận diện chuyển pha ngoài mẫu.",
        en: "Classification stability and out-of-sample transition detection latency.",
      },
      outputs: {
        vi: ["Regime hiện tại", "Xác suất từng regime", "Ma trận chuyển pha"],
        en: ["Current regime", "Per-regime probabilities", "Transition matrix"],
      },
      limitations: {
        vi: ["Nhận diện có độ trễ tự nhiên", "Số trạng thái là lựa chọn mô hình hóa"],
        en: ["Detection has inherent lag", "The number of states is a modeling choice"],
      },
    },
  },
  {
    slug: "vol-garch",
    name: "Volatility GARCH",
    code: "QP-V01",
    markets: ["VNINDEX", "VN30F1M"],
    category: "volatility",
    status: "active",
    visibility: "public",
    access: "members",
    featured: false,
    version: "1.0.5",
    horizons: [1, 5],
    show_performance: false,
    show_forecast: true,
    show_internal_signal: false,
    tagline: {
      vi: "Dự báo biến động có điều kiện cho chỉ số và phái sinh.",
      en: "Conditional volatility forecasting for indices and derivatives.",
    },
    keyOutput: {
      vi: "Biến động dự báo 1–5 ngày",
      en: "1–5 day volatility forecasts",
    },
    description: {
      objective: {
        vi: "Ước lượng và dự báo biến động có điều kiện phục vụ khoảng dự báo và quản trị rủi ro.",
        en: "Estimate and forecast conditional volatility to feed forecast intervals and risk management.",
      },
      intuition: {
        vi: "Biến động có tính bầy đàn — giai đoạn biến động cao thường kéo dài. Điều đó dự báo được tốt hơn chính lợi suất.",
        en: "Volatility clusters — turbulent periods persist. That is far more forecastable than returns themselves.",
      },
      modelType: {
        vi: "Họ mô hình GARCH với phân phối đuôi dày.",
        en: "GARCH-family models with fat-tailed distributions.",
      },
      validation: {
        vi: "Đánh giá bằng loss function chuyên cho biến động (QLIKE) ngoài mẫu.",
        en: "Out-of-sample evaluation with volatility-specific loss functions (QLIKE).",
      },
      outputs: {
        vi: ["Biến động dự báo theo chân trời", "Dải biến động", "Trạng thái biến động"],
        en: ["Per-horizon volatility forecasts", "Volatility bands", "Volatility state"],
      },
      limitations: {
        vi: ["Không dự báo được cú sốc biến động đột ngột", "Giả định cấu trúc có thể bị vi phạm"],
        en: ["Cannot anticipate sudden volatility shocks", "Structural assumptions can be violated"],
      },
    },
  },
  {
    slug: "mc-risk-engine",
    name: "MC Risk Engine",
    code: "QP-K01",
    markets: ["VNINDEX", "VN30", "VN30F1M"],
    category: "risk",
    status: "active",
    visibility: "public",
    access: "members",
    featured: false,
    version: "1.3.0",
    horizons: [20],
    show_performance: false,
    show_forecast: false,
    show_internal_signal: false,
    tagline: {
      vi: "Ước lượng rủi ro và drawdown tương lai bằng mô phỏng.",
      en: "Estimating risk and future drawdowns through simulation.",
    },
    keyOutput: {
      vi: "VaR, Expected Shortfall và phân phối drawdown",
      en: "VaR, Expected Shortfall and drawdown distributions",
    },
    description: {
      objective: {
        vi: "Ước lượng VaR, Expected Shortfall, phân phối drawdown và kịch bản căng thẳng cho danh mục hệ thống.",
        en: "Estimate VaR, Expected Shortfall, drawdown distributions and stress scenarios for the systematic book.",
      },
      intuition: {
        vi: "Rủi ro thật nằm ở phân phối kết quả, không phải một con số trung bình.",
        en: "Real risk lives in the distribution of outcomes, not in a single average.",
      },
      modelType: {
        vi: "Monte Carlo và bootstrap trên phân phối lợi suất có điều kiện regime.",
        en: "Monte Carlo and bootstrap over regime-conditioned return distributions.",
      },
      validation: {
        vi: "Backtesting VaR (tỷ lệ vi phạm), kiểm tra coverage của phân vị.",
        en: "VaR backtesting (violation rates) and percentile coverage checks.",
      },
      outputs: {
        vi: ["VaR và ES theo độ tin cậy", "Phân phối drawdown", "Kịch bản stress"],
        en: ["VaR and ES by confidence level", "Drawdown distributions", "Stress scenarios"],
      },
      limitations: {
        vi: ["Phụ thuộc giả định phân phối", "Kịch bản lịch sử không phủ hết tương lai"],
        en: ["Dependent on distributional assumptions", "Historical scenarios do not cover all futures"],
      },
    },
  },
  {
    slug: "market-breadth",
    name: "Market Breadth Monitor",
    code: "QP-X01",
    markets: ["VN30"],
    category: "regime",
    status: "experimental",
    visibility: "public",
    access: "members",
    featured: false,
    version: "0.3.0",
    horizons: [5],
    show_performance: false,
    show_forecast: false,
    show_internal_signal: false,
    tagline: {
      vi: "Đo độ rộng thị trường qua hành vi đồng thời của các cổ phiếu thành phần.",
      en: "Measuring market breadth through co-movement of constituent stocks.",
    },
    keyOutput: {
      vi: "Chỉ số độ rộng và phân kỳ (thử nghiệm)",
      en: "Breadth and divergence indices (experimental)",
    },
    description: {
      objective: {
        vi: "Phát hiện sớm suy yếu nội tại của xu hướng qua độ rộng tham gia của các mã thành phần.",
        en: "Detect internal trend weakening early through the breadth of constituent participation.",
      },
      intuition: {
        vi: "Chỉ số có thể tăng trong khi phần lớn cổ phiếu đã suy yếu — phân kỳ đó mang thông tin.",
        en: "An index can rise while most stocks already weaken — that divergence carries information.",
      },
      modelType: {
        vi: "Tổ hợp chỉ số độ rộng chuẩn hóa cross-sectional (đang thử nghiệm).",
        en: "A composite of cross-sectionally normalized breadth measures (experimental).",
      },
      validation: {
        vi: "Đang trong giai đoạn kiểm định giả thuyết; chưa có kết quả ngoài mẫu hoàn chỉnh.",
        en: "In hypothesis-testing stage; no complete out-of-sample results yet.",
      },
      outputs: {
        vi: ["Chỉ số độ rộng", "Cảnh báo phân kỳ"],
        en: ["Breadth index", "Divergence alerts"],
      },
      limitations: {
        vi: ["Mô hình thử nghiệm — đầu ra chưa được kiểm định đầy đủ"],
        en: ["Experimental model — outputs not yet fully validated"],
      },
    },
  },
  {
    slug: "sector-rotation",
    name: "Sector Rotation Model",
    code: "QP-X02",
    markets: ["VN30"],
    category: "ranking",
    status: "experimental",
    visibility: "public",
    access: "members",
    featured: false,
    version: "0.2.1",
    horizons: [20],
    show_performance: false,
    show_forecast: false,
    show_internal_signal: false,
    tagline: {
      vi: "Theo dõi luân chuyển dòng tiền giữa các nhóm ngành.",
      en: "Tracking capital rotation across sector groups.",
    },
    keyOutput: {
      vi: "Xếp hạng động lượng ngành (thử nghiệm)",
      en: "Sector momentum rankings (experimental)",
    },
    description: {
      objective: {
        vi: "Nhận diện chu kỳ luân chuyển giữa các nhóm ngành trong rổ VN30.",
        en: "Identify rotation cycles across sector groups within the VN30 basket.",
      },
      intuition: {
        vi: "Dòng tiền không rời thị trường ngay — nó luân chuyển. Bắt được nhịp luân chuyển là bắt được cấu trúc thị trường.",
        en: "Capital rarely leaves the market at once — it rotates. Catching that rotation reveals market structure.",
      },
      modelType: {
        vi: "Mô hình động lượng tương đối giữa nhóm ngành (đang thử nghiệm).",
        en: "Relative momentum model across sector groups (experimental).",
      },
      validation: {
        vi: "Đang kiểm định trên dữ liệu lịch sử; chưa công bố kết quả.",
        en: "Under historical validation; no published results.",
      },
      outputs: {
        vi: ["Xếp hạng ngành", "Trạng thái luân chuyển"],
        en: ["Sector rankings", "Rotation state"],
      },
      limitations: {
        vi: ["Mô hình thử nghiệm — đầu ra chưa được kiểm định đầy đủ", "Phân ngành trong VN30 khá hẹp"],
        en: ["Experimental model — outputs not yet fully validated", "Sector granularity within VN30 is limited"],
      },
    },
  },
  {
    slug: "liquidity-flow",
    name: "Liquidity Flow",
    code: "QP-X03",
    markets: ["VNINDEX"],
    category: "regime",
    status: "archived",
    visibility: "public",
    access: "members",
    featured: false,
    version: "0.9.0",
    horizons: [5],
    show_performance: false,
    show_forecast: false,
    show_internal_signal: false,
    tagline: {
      vi: "Nghiên cứu ban đầu về dòng thanh khoản (đã lưu trữ).",
      en: "Early research on liquidity flows (archived).",
    },
    keyOutput: {
      vi: "Không còn cập nhật",
      en: "No longer updated",
    },
    description: {
      objective: {
        vi: "Nghiên cứu quan hệ giữa thanh khoản giao dịch và lợi suất ngắn hạn.",
        en: "Studied the relationship between trading liquidity and short-term returns.",
      },
      intuition: {
        vi: "Thanh khoản thay đổi trước giá trong một số giai đoạn — giả thuyết không đủ ổn định ngoài mẫu.",
        en: "Liquidity sometimes shifts before price — the hypothesis proved insufficiently stable out of sample.",
      },
      modelType: {
        vi: "Mô hình hồi quy trên đặc trưng thanh khoản (đã lưu trữ).",
        en: "Regression models over liquidity features (archived).",
      },
      validation: {
        vi: "Không vượt qua kiểm định ổn định ngoài mẫu — được lưu trữ để tham chiếu.",
        en: "Did not pass out-of-sample stability validation — archived for reference.",
      },
      outputs: {
        vi: ["Không còn công bố đầu ra"],
        en: ["No outputs are published"],
      },
      limitations: {
        vi: ["Mô hình đã dừng cập nhật từ khi lưu trữ"],
        en: ["The model has not been updated since archival"],
      },
    },
  },
];

export const publicModels = () => MODELS.filter((m) => m.visibility === "public");
export const featuredModels = () => publicModels().filter((m) => m.featured);
export const getModel = (slug: string) =>
  MODELS.find((m) => m.slug === slug && m.visibility === "public");

/** True when the model's outputs are only shown to signed-in members. */
export const requiresAuth = (model: ModelConfig) => model.access === "members";
export const memberModelCount = () =>
  publicModels().filter(requiresAuth).length;
export const previewModelCount = () =>
  publicModels().filter((m) => !requiresAuth(m)).length;

/** Counts used by the "by the numbers" section — derived, never hard-coded. */
export const modelCount = () => MODELS.length;
