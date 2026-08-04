import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { featuredModels, modelCount } from "@/config/models";
import { strategyCount } from "@/config/strategies";
import { Link } from "@/i18n/navigation";
import { usingMockData } from "@/lib/runtime-mode";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";
import { MetricCounter } from "@/components/home/metric-counter";
import { ModelCard } from "@/components/models/model-card";

/** "Quant Percent by the numbers" (§7.4) — counts derived from config. */
export async function ByTheNumbers() {
  const t = await getTranslations("home.numbers");
  const figures = [
    { value: modelCount(), label: t("models") },
    { value: strategyCount(), label: t("strategies") },
    { value: 4, label: t("horizons") },
  ];
  return (
    <section className="container-qp section-pad">
      <p className="eyebrow">{t("eyebrow")}</p>
      <h2 className="title-lg mt-4 max-w-2xl">{t("title")}</h2>
      <div className="mt-12 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-3">
        {figures.map((f, i) => (
          <div key={f.label} className="bg-background p-8">
            <Reveal index={i}>
              <p className="figure text-5xl font-medium tracking-[-0.02em]">
                <MetricCounter value={f.value} />
              </p>
              <p className="mt-3 text-sm text-dim">{f.label}</p>
            </Reveal>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 text-sm text-ink desk:grid-cols-2">
        <p className="flex gap-3">
          <span aria-hidden="true" className="figure text-dim">—</span>
          {t("validation")}
        </p>
        <p className="flex gap-3">
          <span aria-hidden="true" className="figure text-dim">—</span>
          {t("focus")}
        </p>
      </div>
    </section>
  );
}

/** Research systems grid (§7.5). */
export async function ResearchSystems() {
  const t = await getTranslations("home.systems");
  const tc = await getTranslations("common");
  const models = featuredModels();
  return (
    <section className="border-t border-border bg-surface">
      <div className="container-qp section-pad">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 className="title-lg mt-4">{t("title")}</h2>
            <p className="mt-4 max-w-2xl text-ink">{t("description")}</p>
          </div>
          <Link
            href="/models"
            className="inline-flex items-center gap-2 text-[13px] font-medium underline-offset-4 hover:underline"
          >
            {t("viewAllModels")} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 desk:grid-cols-4">
          {models.map((m, i) => (
            <Reveal key={m.slug} index={i} className="h-full [&>article]:h-full">
              <ModelCard model={m} />
            </Reveal>
          ))}
        </div>
        {usingMockData && (
          <p className="mt-6 text-xs text-dim">{tc("mockNotice")}</p>
        )}
      </div>
    </section>
  );
}

/** Closing CTA (§7.8) — no "invest now" style calls, per spec. */
export async function HomeCta() {
  const t = await getTranslations("home.cta");
  return (
    <section className="border-t border-border bg-surface">
      <div className="container-qp section-pad text-center">
        <h2 className="title-lg mx-auto max-w-3xl">{t("title")}</h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/contact">{t("contact")}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact?type=investor_interest">{t("register")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
