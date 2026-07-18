import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { featuredModels, modelCount } from "@/config/models";
import { strategyCount } from "@/config/strategies";
import { Link } from "@/i18n/navigation";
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
        <p className="mt-6 text-xs text-dim">{tc("mockNotice")}</p>
      </div>
    </section>
  );
}

const STEP_KEYS = [
  "data",
  "hypothesis",
  "modeling",
  "validation",
  "simulation",
  "paper",
  "monitoring",
] as const;

/** Scientific approach preview (§7.6). */
export async function ApproachPreview() {
  const t = await getTranslations("home.approach");
  return (
    <section className="container-qp section-pad">
      <p className="eyebrow">{t("eyebrow")}</p>
      <h2 className="title-lg mt-4">{t("title")}</h2>
      <p className="mt-4 max-w-2xl text-ink">{t("description")}</p>

      <ol className="mt-12 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 desk:grid-cols-7">
        {STEP_KEYS.map((key, i) => (
          <li key={key} className="bg-background p-5">
            <Reveal index={i}>
              <p className="figure text-xs text-dim">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-[15px] font-semibold leading-snug">
                {t(`steps.${key}.name`)}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-dim">
                {t(`steps.${key}.text`)}
              </p>
            </Reveal>
          </li>
        ))}
      </ol>

      <Button asChild variant="ghost" className="mt-10">
        <Link href="/scientific-approach">{t("cta")}</Link>
      </Button>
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
