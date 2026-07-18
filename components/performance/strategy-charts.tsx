"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { EChartsCoreOption } from "echarts/core";
import { useApi } from "@/lib/api/fetcher";
import type {
  PerformanceSeries,
  Simulation,
  StrategyMetrics,
} from "@/lib/api/types";
import { CHART, EChart } from "@/components/charts/echart";
import { DataState } from "@/components/states/data-state";
import { DataFreshnessLabel } from "@/components/states/data-freshness-label";
import { InfoTip } from "@/components/info-tip";
import { fmtNumber, fmtPercent } from "@/lib/format";
import { useIsMobile } from "@/lib/use-is-mobile";

const AXIS = {
  category: (data: string[], dim = CHART.dim) => ({
    type: "category" as const,
    data,
    axisLine: { lineStyle: { color: CHART.border } },
    axisLabel: { color: dim },
    axisTick: { show: false },
  }),
  value: (formatter?: (v: number) => string) => ({
    type: "value" as const,
    scale: true,
    splitLine: { lineStyle: { color: CHART.surface } },
    axisLabel: { color: CHART.dim, ...(formatter ? { formatter } : {}) },
  }),
};

function Panel({
  title,
  tip,
  children,
  note,
}: {
  title: string;
  tip?: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-border p-5">
      <h3 className="flex items-center gap-2 text-sm font-medium">
        {title} {tip && <InfoTip text={tip} />}
      </h3>
      {note && <p className="mt-1 text-xs text-dim">{note}</p>}
      {children}
    </div>
  );
}

/** All §10.3 charts + §10.4 metrics for one strategy. */
export function StrategyCharts({ slug }: { slug: string }) {
  const t = useTranslations("performance.detail");
  const g = useTranslations("glossary");
  const locale = useLocale();
  const isMobile = useIsMobile();

  const series = useApi<PerformanceSeries>(
    `/api/v1/strategies/${slug}/performance`
  );
  const metrics = useApi<StrategyMetrics>(`/api/v1/strategies/${slug}/metrics`);
  const sim = useApi<Simulation>(`/api/v1/strategies/${slug}/simulations`);

  const pct = (v: number) => fmtPercent(v, locale, 0);

  const points = useMemo(() => {
    const all = series.data?.points ?? [];
    const step = Math.max(1, Math.floor(all.length / (isMobile ? 150 : 450)));
    return all.filter((_, i) => i % step === 0 || i === all.length - 1);
  }, [series.data, isMobile]);

  const equityOption = useMemo<EChartsCoreOption>(() => {
    return {
      legend: { show: true },
      xAxis: AXIS.category(points.map((p) => p.time)),
      yAxis: AXIS.value((v: number) => fmtNumber(v, locale)),
      series: [
        {
          name: t("equityCurve"),
          type: "line",
          data: points.map((p) => p.equity),
          showSymbol: false,
          lineStyle: { color: CHART.ink, width: 1.5 },
          itemStyle: { color: CHART.ink },
        },
        {
          name: t("benchmark"),
          type: "line",
          data: points.map((p) => p.benchmark),
          showSymbol: false,
          lineStyle: { color: CHART.faint, width: 1.2, type: "dashed" },
          itemStyle: { color: CHART.faint },
        },
      ],
    };
  }, [points, t, locale]);

  const drawdownOption = useMemo<EChartsCoreOption>(
    () => ({
      xAxis: AXIS.category(points.map((p) => p.time)),
      yAxis: AXIS.value(pct),
      tooltip: {
        trigger: "axis",
        valueFormatter: (v: unknown) => fmtPercent(Number(v), locale),
      },
      series: [
        {
          name: t("drawdown"),
          type: "line",
          data: points.map((p) => p.drawdown),
          showSymbol: false,
          lineStyle: { color: CHART.negative, width: 1.2 },
          itemStyle: { color: CHART.negative },
          areaStyle: { color: CHART.negative, opacity: 0.12 },
        },
      ],
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points, t, locale]
  );

  const monthlyOption = useMemo<EChartsCoreOption>(() => {
    const monthly = series.data?.monthly_returns ?? [];
    const years = [...new Set(monthly.map((m) => m.year))].sort();
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const maxAbs = Math.max(0.01, ...monthly.map((m) => Math.abs(m.value)));
    return {
      grid: { left: 8, right: 8, top: 8, bottom: 40, containLabel: true },
      tooltip: {
        position: "top",
        formatter: (p: { data: [number, number, number] }) =>
          `${years[p.data[1]]}-${String(months[p.data[0]]).padStart(2, "0")}: ${fmtPercent(p.data[2], locale)}`,
      },
      xAxis: AXIS.category(months.map((m) => String(m))),
      yAxis: {
        type: "category" as const,
        data: years.map(String),
        axisLine: { lineStyle: { color: CHART.border } },
        axisLabel: { color: CHART.dim },
        axisTick: { show: false },
      },
      visualMap: {
        min: -maxAbs,
        max: maxAbs,
        calculable: false,
        orient: "horizontal",
        left: "center",
        bottom: 0,
        itemHeight: 80,
        textStyle: { color: CHART.dim, fontFamily: CHART.mono, fontSize: 10 },
        inRange: { color: ["#b3362c", "#f4f4f2", "#1f7a4d"] },
        formatter: (v: number) => fmtPercent(Number(v), locale, 0),
      },
      series: [
        {
          type: "heatmap",
          data: monthly.map((m) => [
            months.indexOf(m.month),
            years.indexOf(m.year),
            m.value,
          ]),
          itemStyle: { borderColor: "#ffffff", borderWidth: 1 },
          label: {
            show: !isMobile,
            fontSize: 9,
            fontFamily: CHART.mono,
            color: CHART.ink,
            formatter: (p: { data: [number, number, number] }) =>
              fmtPercent(p.data[2], locale, 0),
          },
        },
      ],
    };
  }, [series.data, locale, isMobile]);

  const rollingOption = useMemo<EChartsCoreOption>(() => {
    const vol = series.data?.rolling_volatility ?? [];
    const sharpe = series.data?.rolling_sharpe ?? [];
    return {
      legend: { show: true },
      xAxis: AXIS.category(vol.map((p) => p.time)),
      yAxis: [AXIS.value(pct), AXIS.value()],
      series: [
        {
          name: t("rollingVolatility"),
          type: "line",
          data: vol.map((p) => p.value),
          showSymbol: false,
          yAxisIndex: 0,
          lineStyle: { color: CHART.ink, width: 1.2 },
          itemStyle: { color: CHART.ink },
        },
        {
          name: t("rollingSharpe"),
          type: "line",
          data: sharpe.map((p) => p.value),
          showSymbol: false,
          yAxisIndex: 1,
          lineStyle: { color: CHART.faint, width: 1.2, type: "dashed" },
          itemStyle: { color: CHART.faint },
        },
      ],
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series.data, t, locale]);

  const distributionOption = useMemo<EChartsCoreOption>(() => {
    const dist = series.data?.return_distribution ?? [];
    return {
      xAxis: AXIS.category(dist.map((d) => `${d.bucket}%`)),
      yAxis: AXIS.value(),
      series: [
        {
          name: t("returnDistribution"),
          type: "bar",
          data: dist.map((d) => d.count),
          barWidth: "70%",
          itemStyle: { color: CHART.ink },
        },
      ],
    };
  }, [series.data, t]);

  const mcOption = useMemo<EChartsCoreOption>(() => {
    const band = sim.data?.band ?? [];
    const base = band.map((b) => b.p05);
    const seg = (hi: number[], lo: number[]) => hi.map((v, i) => v - lo[i]);
    const p25 = band.map((b) => b.p25);
    const p75 = band.map((b) => b.p75);
    const p95 = band.map((b) => b.p95);
    return {
      xAxis: AXIS.category(band.map((b) => b.time)),
      yAxis: AXIS.value(pct),
      tooltip: {
        trigger: "axis",
        formatter: (params: { dataIndex: number }[]) => {
          const i = params[0]?.dataIndex ?? 0;
          const b = band[i];
          if (!b) return "";
          return [
            b.time,
            `p95: ${fmtPercent(b.p95, locale)}`,
            `p75: ${fmtPercent(b.p75, locale)}`,
            `p50: ${fmtPercent(b.p50, locale)}`,
            `p25: ${fmtPercent(b.p25, locale)}`,
            `p05: ${fmtPercent(b.p05, locale)}`,
          ].join("<br/>");
        },
      },
      series: [
        {
          name: "_base",
          type: "line",
          data: base,
          stack: "mc",
          showSymbol: false,
          lineStyle: { opacity: 0 },
          itemStyle: { opacity: 0 },
        },
        {
          name: "p05–p25",
          type: "line",
          data: seg(p25, base),
          stack: "mc",
          showSymbol: false,
          lineStyle: { opacity: 0 },
          areaStyle: { color: CHART.lightgray, opacity: 0.35 },
          itemStyle: { color: CHART.lightgray },
        },
        {
          name: "p25–p75",
          type: "line",
          data: seg(p75, p25),
          stack: "mc",
          showSymbol: false,
          lineStyle: { opacity: 0 },
          areaStyle: { color: CHART.faint, opacity: 0.4 },
          itemStyle: { color: CHART.faint },
        },
        {
          name: "p75–p95",
          type: "line",
          data: seg(p95, p75),
          stack: "mc",
          showSymbol: false,
          lineStyle: { opacity: 0 },
          areaStyle: { color: CHART.lightgray, opacity: 0.35 },
          itemStyle: { color: CHART.lightgray },
        },
        {
          name: "p50",
          type: "line",
          data: sim.data?.band.map((b) => b.p50) ?? [],
          showSymbol: false,
          lineStyle: { color: CHART.ink, width: 1.5 },
          itemStyle: { color: CHART.ink },
        },
      ],
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim.data, locale]);

  const m = metrics.data?.metrics;
  const metricTips: Partial<Record<string, string>> = {
    sharpe: g("sharpe"),
    sortino: g("sortino"),
    maxDrawdown: g("drawdown"),
    calmar: g("calmar"),
    winRate: g("winRate"),
    profitFactor: g("profitFactor"),
    turnover: g("turnover"),
    exposure: g("exposure"),
  };
  const percentKeys = new Set([
    "totalReturn",
    "annualizedReturn",
    "volatility",
    "maxDrawdown",
    "winRate",
    "exposure",
    "transactionCost",
    "benchmarkReturn",
  ]);

  return (
    <DataState
      loading={series.isLoading}
      error={series.error}
      onRetry={() => series.mutate()}
      empty={series.data && series.data.points.length === 0}
      freshness={series.data}
      skeletonRows={10}
    >
      {series.data && (
        <div className="space-y-6">
          {/* Metrics (§10.4) — only valid values, missing stays missing */}
          {m && (
            <div className="grid grid-cols-2 gap-px overflow-hidden border border-border bg-border sm:grid-cols-3 desk:grid-cols-5">
              {(Object.keys(m) as (keyof typeof m)[])
                .filter((k) => m[k] !== null)
                .map((k) => (
                  <div key={k} className="bg-background p-4">
                    <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.06em] text-dim">
                      {t(`metricNames.${k}`)}
                      {metricTips[k] && <InfoTip text={metricTips[k]} />}
                    </p>
                    <p className="figure mt-1.5 text-lg font-medium">
                      {percentKeys.has(k)
                        ? fmtPercent(m[k] as number, locale)
                        : fmtNumber(m[k] as number, locale)}
                    </p>
                  </div>
                ))}
            </div>
          )}

          <Panel title={t("equityCurve")}>
            <EChart option={equityOption} ariaLabel={t("equityCurve")} className="mt-3 h-80" />
          </Panel>

          <Panel title={t("drawdown")} tip={g("drawdown")}>
            <EChart option={drawdownOption} ariaLabel={t("drawdown")} className="mt-3 h-52" />
          </Panel>

          <div className="grid gap-6 desk:grid-cols-2">
            <Panel title={t("monthlyReturns")}>
              <EChart option={monthlyOption} ariaLabel={t("monthlyReturns")} className="mt-3 h-72" />
            </Panel>
            <Panel title={t("returnDistribution")}>
              <EChart
                option={distributionOption}
                ariaLabel={t("returnDistribution")}
                className="mt-3 h-72"
              />
            </Panel>
          </div>

          <Panel title={`${t("rollingVolatility")} · ${t("rollingSharpe")}`}>
            <EChart
              option={rollingOption}
              ariaLabel={`${t("rollingVolatility")} / ${t("rollingSharpe")}`}
              className="mt-3 h-64"
            />
          </Panel>

          <DataState
            loading={sim.isLoading}
            error={sim.error}
            onRetry={() => sim.mutate()}
            empty={sim.data && sim.data.band.length === 0}
            skeletonRows={5}
          >
            {sim.data && (
              <Panel
                title={t("monteCarlo")}
                tip={g("monteCarlo")}
                note={t("monteCarloDescription", {
                  n: fmtNumber(sim.data.n_paths, locale),
                })}
              >
                <EChart option={mcOption} ariaLabel={t("monteCarlo")} className="mt-3 h-72" />
              </Panel>
            )}
          </DataState>

          <DataFreshnessLabel freshness={series.data} />
        </div>
      )}
    </DataState>
  );
}
