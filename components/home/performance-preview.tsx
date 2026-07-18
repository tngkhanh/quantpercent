"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useApi } from "@/lib/api/fetcher";
import type { PerformanceSeries, StrategyMetrics } from "@/lib/api/types";
import { DataState } from "@/components/states/data-state";
import { DataFreshnessLabel } from "@/components/states/data-freshness-label";
import { Sparkline } from "@/components/sparkline";
import { Button } from "@/components/ui/button";
import { fmtPercent } from "@/lib/format";

const FEATURED = "vn30f1m-paper";

/** Home performance preview (spec §7.7) — clearly labeled result type. */
export function PerformancePreview() {
  const t = useTranslations("home.performance");
  const tp = useTranslations("performance");
  const tc = useTranslations("common");
  const locale = useLocale();
  const series = useApi<PerformanceSeries>(
    `/api/v1/strategies/${FEATURED}/performance`
  );
  const metrics = useApi<StrategyMetrics>(
    `/api/v1/strategies/${FEATURED}/metrics`
  );

  const equity = series.data?.points.map((p) => p.equity) ?? [];
  const drawdown = series.data?.points.map((p) => p.drawdown) ?? [];
  const m = metrics.data?.metrics;

  return (
    <section className="border-t border-border">
      <div className="container-qp section-pad">
        <div className="grid gap-12 desk:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 className="title-lg mt-4">{t("title")}</h2>
            <p className="mt-5 max-w-md text-ink">{t("description")}</p>
            <Button asChild variant="outline" className="mt-8">
              <Link href="/performance">{t("cta")}</Link>
            </Button>
          </div>

          <DataState
            loading={series.isLoading || metrics.isLoading}
            error={series.error || metrics.error}
            onRetry={() => {
              series.mutate();
              metrics.mutate();
            }}
            empty={series.data && series.data.points.length === 0}
            freshness={series.data}
            skeletonRows={6}
          >
            {series.data && (
              <div className="border border-border p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium">VN30F1M System</p>
                  <span className="border border-border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-dim">
                    {tc(`resultType.${series.data.result_type}`)}
                  </span>
                </div>
                <div className="mt-4 text-foreground">
                  <Sparkline
                    values={equity}
                    width={560}
                    height={120}
                    className="h-28 w-full"
                    label={tp("detail.equityCurve")}
                  />
                </div>
                <div className="mt-2 text-dim">
                  <Sparkline
                    values={drawdown}
                    width={560}
                    height={40}
                    className="h-10 w-full"
                    label={tp("detail.drawdown")}
                  />
                </div>
                {m && (
                  <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-border pt-5">
                    {m.annualizedReturn !== null && (
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.08em] text-dim">
                          {tp("detail.metricNames.annualizedReturn")}
                        </dt>
                        <dd className="figure mt-1 text-lg">
                          {fmtPercent(m.annualizedReturn, locale)}
                        </dd>
                      </div>
                    )}
                    {m.maxDrawdown !== null && (
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.08em] text-dim">
                          {tp("detail.metricNames.maxDrawdown")}
                        </dt>
                        <dd className="figure mt-1 text-lg">
                          {fmtPercent(m.maxDrawdown, locale)}
                        </dd>
                      </div>
                    )}
                    {m.sharpe !== null && (
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.08em] text-dim">
                          {tp("detail.metricNames.sharpe")}
                        </dt>
                        <dd className="figure mt-1 text-lg">{m.sharpe}</dd>
                      </div>
                    )}
                  </dl>
                )}
                <p className="mt-4 text-xs text-dim">{tp("labelNote")}</p>
                <DataFreshnessLabel freshness={series.data} />
              </div>
            )}
          </DataState>
        </div>
      </div>
    </section>
  );
}
