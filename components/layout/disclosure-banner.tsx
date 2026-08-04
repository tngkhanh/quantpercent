import { getTranslations } from "next-intl/server";
import { AlertTriangle, Info } from "lucide-react";
import { usingMockData } from "@/lib/runtime-mode";

/**
 * Short legal / data-provenance strip shown on model, market and
 * performance pages (spec §14, §20).
 *
 * The `mock` variant is not a decoration: while the site runs on the
 * built-in mock API the market figures are fabricated, and saying so
 * loudly is the whole point. Once wired to the backend the notice would
 * be false, so it disappears and the legal disclaimer takes its place.
 */
export async function DisclosureBanner({
  variant = "legal",
}: {
  variant?: "legal" | "mock";
}) {
  const t = await getTranslations(
    variant === "legal" || !usingMockData ? "footer" : "common"
  );

  if (variant === "mock" && usingMockData) {
    return (
      <div className="border-b border-caution/40 bg-caution/10">
        <div className="container-qp flex items-start gap-2 py-2.5">
          <AlertTriangle
            className="mt-0.5 size-3.5 shrink-0 text-caution"
            aria-hidden="true"
          />
          <p className="text-[11.5px] font-medium leading-snug text-ink">
            {t("mockNotice")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        variant === "mock"
          ? "border-b border-brand/20 bg-brand-soft/55"
          : "border-b border-signal/20 bg-signal-soft/60"
      }
    >
      <div className="container-qp flex items-start gap-2 py-2.5">
        <Info className="mt-0.5 size-3.5 shrink-0 text-dim" aria-hidden="true" />
        <p className="text-[11.5px] leading-snug text-dim">{t("disclaimer")}</p>
      </div>
    </div>
  );
}
