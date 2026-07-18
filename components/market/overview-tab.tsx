"use client";

import { useLocale, useTranslations } from "next-intl";
import { useApi } from "@/lib/api/fetcher";
import type { MarketOverview, SystemStatus } from "@/lib/api/types";
import { DataState } from "@/components/states/data-state";
import { DataFreshnessLabel } from "@/components/states/data-freshness-label";
import { RegimeBadge, RiskBadge, SignalBadge } from "@/components/market/badges";
import { InfoTip } from "@/components/info-tip";
import {
  directionSymbol,
  fmtPercent,
  fmtPrice,
  fmtSignedPercent,
} from "@/lib/format";
import { cn } from "@/lib/utils";

function Tile({
  label,
  tip,
  children,
}: {
  label: string;
  tip?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-background p-5">
      <p className="flex items-center gap-1.5 text-xs font-medium text-dim">
        {label} {tip && <InfoTip text={tip} />}
      </p>
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

export function OverviewTab() {
  const t = useTranslations("market.overview");
  const g = useTranslations("glossary");
  const tp = useTranslations("home.pulse");
  const locale = useLocale();
  const { data, error, isLoading, mutate } = useApi<MarketOverview>(
    "/api/v1/market/overview"
  );
  const status = useApi<SystemStatus>("/api/v1/status");

  return (
    <DataState
      loading={isLoading}
      error={error}
      onRetry={() => mutate()}
      empty={data && data.quotes.length === 0}
      freshness={data}
      skeletonRows={8}
    >
      {data && (
        <>
          <div className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 desk:grid-cols-3">
            <Tile label={t("marketState")} tip={g("regime")}>
              <div className="flex flex-wrap items-center gap-2">
                <RegimeBadge regime={data.regime} />
                <span className="figure text-xs text-dim">
                  P = {fmtPercent(data.regime_probability, locale)}
                </span>
              </div>
            </Tile>
            <Tile label={t("signal")}>
              <SignalBadge signal={data.public_signal} />
            </Tile>
            <Tile label={t("modelConsensus")} tip={g("modelConsensus")}>
              <p className="figure text-2xl font-medium">
                {fmtPercent(data.model_consensus, locale)}
              </p>
            </Tile>
            <Tile label={tp("probabilityUp")} tip={g("probabilityUp")}>
              <p className="figure text-2xl font-medium">
                {fmtPercent(data.probability_up, locale)}
              </p>
            </Tile>
            <Tile label={t("probabilityDown")} tip={g("downsideProbability")}>
              <p className="figure text-2xl font-medium">
                {fmtPercent(data.probability_down, locale)}
              </p>
            </Tile>
            <Tile label={tp("volatility")} tip={g("volatility")}>
              <p className="figure text-2xl font-medium">
                {fmtPercent(data.volatility, locale)}
              </p>
            </Tile>
            <Tile label={tp("riskState")} tip={g("riskState")}>
              <div className="flex flex-wrap items-center gap-2">
                <RiskBadge risk={data.risk_state} />
                <span className="figure text-xs text-dim">
                  {data.risk_score}/100
                </span>
              </div>
            </Tile>
            {data.quotes.map((q) => (
              <Tile key={q.symbol} label={q.name}>
                <p className="figure text-2xl font-medium">
                  {fmtPrice(q.price, locale)}
                </p>
                <p
                  className={cn(
                    "figure mt-1 text-sm",
                    q.change_percent > 0 && "text-positive",
                    q.change_percent < 0 && "text-negative"
                  )}
                >
                  <span aria-hidden="true">
                    {directionSymbol(q.change_percent)}{" "}
                  </span>
                  {fmtSignedPercent(q.change_percent / 100, locale)}
                </p>
              </Tile>
            ))}
            <Tile label={t("systemStatus")}>
              {status.data ? (
                <p className="flex items-center gap-2 text-sm">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2 rounded-full",
                      status.data.services.every((s) => s.status === "operational")
                        ? "bg-positive"
                        : "bg-caution"
                    )}
                  />
                  {t("operational")}
                </p>
              ) : (
                <p className="text-sm text-dim">—</p>
              )}
            </Tile>
          </div>
          <DataFreshnessLabel freshness={data} />
        </>
      )}
    </DataState>
  );
}
