"use client";

import { useTranslations } from "next-intl";
import type { PublicSignal, Regime, RiskState } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/**
 * State badges — meaning is carried by symbol + text label, never color
 * alone (spec §15.1). Colors stay muted and secondary.
 */

const REGIME_GLYPH: Record<Regime, string> = {
  bullish: "▲",
  bullish_transition: "△",
  bearish: "▼",
  bearish_transition: "▽",
  sideways: "–",
  turbulent: "≈",
};

export function RegimeBadge({
  regime,
  className,
}: {
  regime: Regime;
  className?: string;
}) {
  const t = useTranslations("common.regime");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border border-border px-2 py-0.5 text-xs font-medium",
        className
      )}
    >
      <span aria-hidden="true" className="text-dim">
        {REGIME_GLYPH[regime]}
      </span>
      {t(regime)}
    </span>
  );
}

const RISK_LEVEL: Record<RiskState, number> = {
  low: 1,
  moderate: 2,
  elevated: 3,
  high: 4,
};

export function RiskBadge({
  risk,
  className,
}: {
  risk: RiskState;
  className?: string;
}) {
  const t = useTranslations("common.riskState");
  const level = RISK_LEVEL[risk];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border border-border px-2 py-0.5 text-xs font-medium",
        level === 4 && "border-negative/40 text-negative",
        level === 3 && "text-caution",
        className
      )}
    >
      <span aria-hidden="true" className="tracking-[0.15em]">
        {"●".repeat(level)}
        {"○".repeat(4 - level)}
      </span>
      {t(risk)}
    </span>
  );
}

/** Public trading-system state (§8.5): Bullish/Neutral/Defensive/High Risk/Low Conviction. */
export function SignalBadge({
  signal,
  className,
}: {
  signal: PublicSignal;
  className?: string;
}) {
  const t = useTranslations("common.signal");
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.08em]",
        signal === "high_risk"
          ? "border-negative/40 text-negative"
          : "border-foreground text-foreground",
        className
      )}
    >
      {t(signal)}
    </span>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: "active" | "paper_trading" | "experimental" | "archived";
  className?: string;
}) {
  const t = useTranslations("common.modelStatus");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border border-border px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em]",
        status === "archived" ? "text-dim" : "text-foreground",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          status === "active" && "bg-positive",
          status === "paper_trading" && "bg-caution",
          status === "experimental" && "bg-dim",
          status === "archived" && "bg-lightgray"
        )}
      />
      {t(status)}
    </span>
  );
}
