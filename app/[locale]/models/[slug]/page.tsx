import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getModel, publicModels } from "@/config/models";
import { Link } from "@/i18n/navigation";
import { DisclosureBanner } from "@/components/layout/disclosure-banner";
import { StatusBadge } from "@/components/market/badges";
import {
  CurrentOutput,
  ForecastChart,
  HistoricalForecasts,
} from "@/components/models/model-output";

export function generateStaticParams() {
  return publicModels().map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const model = getModel(slug);
  if (!model) return {};
  const l = locale as "vi" | "en";
  return { title: model.name, description: model.tagline[l] };
}

/** Model detail page (§9.2). */
export default async function ModelDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const model = getModel(slug);
  if (!model) notFound();
  const l = locale as "vi" | "en";
  const t = await getTranslations("models");
  const tc = await getTranslations("common");
  const symbol = model.markets[0];

  const overviewRows: { label: string; value: React.ReactNode }[] = [
    { label: t("detail.problem"), value: t(`categories.${model.category}`) },
    { label: t("detail.assets"), value: model.markets.join(", ") },
    {
      label: t("detail.horizons"),
      value: model.horizons
        .map((h) => tc("horizonDays", { count: h }))
        .join(" · "),
    },
    { label: t("detail.version"), value: `v${model.version}` },
  ];

  const description = model.description;
  const descriptionRows = [
    { label: t("detail.objective"), value: description.objective[l] },
    { label: t("detail.intuition"), value: description.intuition[l] },
    { label: t("detail.modelType"), value: description.modelType[l] },
    { label: t("detail.validation"), value: description.validation[l] },
  ];

  return (
    <main>
      <DisclosureBanner variant="legal" />
      <div className="container-qp py-12 desk:py-16">
        {/* Overview (§9.2) */}
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="figure text-xs uppercase tracking-[0.08em] text-dim">
              {model.code}
            </p>
            <h1 className="title-lg mt-2">{model.name}</h1>
            <p className="mt-4 max-w-2xl text-lg text-ink">{model.tagline[l]}</p>
          </div>
          <StatusBadge status={model.status} />
        </div>

        <dl className="mt-8 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 desk:grid-cols-4">
          {overviewRows.map((row) => (
            <div key={row.label} className="bg-background p-5">
              <dt className="text-[11px] uppercase tracking-[0.08em] text-dim">
                {row.label}
              </dt>
              <dd className="mt-1.5 text-sm font-medium">{row.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 space-y-14">
          {model.show_forecast && (
            <>
              <CurrentOutput modelSlug={model.slug} symbol={symbol} />
              <ForecastChart modelSlug={model.slug} symbol={symbol} />
              <HistoricalForecasts modelSlug={model.slug} symbol={symbol} />
            </>
          )}

          {model.show_performance && model.strategySlug && (
            <section className="border border-border bg-surface p-6">
              <p className="text-sm text-ink">
                {t("card.keyOutput")}: {model.keyOutput[l]}
              </p>
              <Link
                href={`/performance/${model.strategySlug}`}
                className="mt-3 inline-block text-[13px] font-medium underline-offset-4 hover:underline"
              >
                {tc("viewDetails")} →
              </Link>
            </section>
          )}

          {/* Description (§9.2) — objectives and limits only, no internals */}
          <section>
            <h2 className="title-md">{t("detail.description")}</h2>
            <dl className="mt-6 max-w-3xl space-y-6">
              {descriptionRows.map((row) => (
                <div key={row.label}>
                  <dt className="text-sm font-semibold">{row.label}</dt>
                  <dd className="mt-1.5 leading-relaxed text-ink">{row.value}</dd>
                </div>
              ))}
              <div>
                <dt className="text-sm font-semibold">{t("detail.outputs")}</dt>
                <dd className="mt-1.5">
                  <ul className="space-y-1.5 text-ink">
                    {description.outputs[l].map((o) => (
                      <li key={o} className="flex gap-2.5">
                        <span aria-hidden="true" className="figure text-dim">
                          —
                        </span>
                        {o}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold">
                  {t("detail.limitations")}
                </dt>
                <dd className="mt-1.5">
                  <ul className="space-y-1.5 text-ink">
                    {description.limitations[l].map((o) => (
                      <li key={o} className="flex gap-2.5">
                        <span aria-hidden="true" className="figure text-dim">
                          —
                        </span>
                        {o}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
            <p className="mt-8 max-w-3xl border-l-2 border-lightgray pl-4 text-sm text-dim">
              {t("detail.disclosureNote")}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
