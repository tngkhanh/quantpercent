import { getLocale, getTranslations } from "next-intl/server";
import type { ModelConfig } from "@/config/models";
import { Link } from "@/i18n/navigation";
import { StatusBadge } from "@/components/market/badges";
import { Sparkline } from "@/components/sparkline";
import { hashSeed, mulberry32 } from "@/lib/mock/seeded-random";
import { fmtDate } from "@/lib/format";
import { lastTradingDay } from "@/lib/mock/market";

/** Model card (spec §7.5) — content comes entirely from config/models.ts. */
export async function ModelCard({ model }: { model: ModelConfig }) {
  const locale = (await getLocale()) as "vi" | "en";
  const t = await getTranslations("models");
  const tc = await getTranslations("common");

  // Deterministic decorative mini-series per model
  const rng = mulberry32(hashSeed("card", model.slug));
  const values: number[] = [];
  for (let i = 0, v = 1; i < 40; i++) {
    v *= 1 + (rng() - 0.47) * 0.02;
    values.push(v);
  }

  const updated = lastTradingDay().toISOString();

  return (
    <article className="flex flex-col border border-border bg-background p-6 transition-colors hover:border-foreground">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold leading-tight">{model.name}</h3>
          <p className="figure mt-1 text-[11px] uppercase tracking-[0.08em] text-dim">
            {model.code} · v{model.version}
          </p>
        </div>
        <StatusBadge status={model.status} />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink">
        {model.tagline[locale]}
      </p>

      <div className="mt-5 text-dim">
        <Sparkline values={values} width={280} height={48} className="h-12 w-full" />
      </div>

      <dl className="mt-5 flex-1 space-y-2.5 border-t border-border pt-5 text-[13px]">
        <div className="flex justify-between gap-4">
          <dt className="text-dim">{t("card.market")}</dt>
          <dd className="figure text-right">{model.markets.join(", ")}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-dim">{t("card.category")}</dt>
          <dd className="text-right">{t(`categories.${model.category}`)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-dim">{t("card.keyOutput")}</dt>
          <dd className="text-right">{model.keyOutput[locale]}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-dim">{t("card.updated")}</dt>
          <dd className="figure text-right">
            {model.status === "archived" ? "—" : fmtDate(updated, locale)}
          </dd>
        </div>
      </dl>

      <Link
        href={`/models/${model.slug}`}
        className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium underline-offset-4 hover:underline"
      >
        {tc("viewDetails")} <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
