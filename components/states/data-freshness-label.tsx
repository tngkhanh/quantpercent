"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Freshness } from "@/lib/api/types";
import { fmtDateTime } from "@/lib/format";
import { usingMockData } from "@/lib/runtime-mode";

/** What the figures above this label actually are. */
export type Provenance = "research" | "market" | "illustrative";

/**
 * Timestamp rendered under every data block (spec §20).
 *
 * The provenance tag is derived, never assumed. Market data is only
 * called illustrative while the site runs on the mock API; once it is
 * wired to the backend the data is real, and mislabelling it would be
 * just as wrong as presenting mock numbers as real.
 */
export function DataFreshnessLabel({
  freshness,
  modelVersion,
  provenance,
}: {
  freshness: Freshness;
  modelVersion?: string;
  provenance?: Provenance;
}) {
  const t = useTranslations("common");
  const locale = useLocale();
  const tag: Provenance =
    provenance ?? (usingMockData ? "illustrative" : "market");

  const label =
    tag === "research"
      ? t("researchOutput")
      : tag === "market"
        ? t("marketData")
        : t("illustrative");

  return (
    <p className="figure mt-3 text-[11px] leading-relaxed text-dim">
      {t("freshness.dataAsOf")}: {fmtDateTime(freshness.data_as_of, locale)}
      {" · "}
      {t("freshness.generatedAt")}: {fmtDateTime(freshness.generated_at, locale)}
      {freshness.delay_minutes > 0 && (
        <> · {t("freshness.delayedBy", { minutes: freshness.delay_minutes })}</>
      )}
      {modelVersion && (
        <>
          {" · "}
          {t("freshness.modelVersion")}: {modelVersion}
        </>
      )}
      {" · "}
      <span className="uppercase tracking-[0.08em]">{label}</span>
    </p>
  );
}
