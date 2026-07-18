import type { Metadata } from "next";
import { localeAlternates } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { STRATEGIES } from "@/config/strategies";
import { Link } from "@/i18n/navigation";
import { DisclosureBanner } from "@/components/layout/disclosure-banner";
import { fmtDate } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta.performance" });
  return { title: t("title"), description: t("description"), alternates: localeAlternates(locale, "/performance") };
}

/** Performance reports list (§10) — one clearly-labeled result type each. */
export default async function PerformancePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as "vi" | "en";
  const t = await getTranslations("performance");
  const tc = await getTranslations("common");

  return (
    <main>
      <DisclosureBanner variant="mock" />
      <div className="container-qp py-12 desk:py-16">
        <h1 className="title-lg">{t("title")}</h1>
        <p className="mt-4 max-w-2xl text-ink">{t("description")}</p>
        <p className="mt-3 max-w-2xl text-sm text-dim">{t("labelNote")}</p>

        <div className="mt-10 grid gap-5 desk:grid-cols-2">
          {STRATEGIES.map((s) => (
            <article
              key={s.slug}
              className="flex flex-col border border-border p-6 transition-colors hover:border-foreground"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-lg font-semibold leading-tight">{s.name}</h2>
                <span className="border border-border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-dim">
                  {tc(`resultType.${s.resultType}`)}
                </span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink">
                {s.summary[l]}
              </p>
              <dl className="mt-5 space-y-2 border-t border-border pt-4 text-[13px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-dim">{t("strategyCard.period")}</dt>
                  <dd className="figure">
                    {fmtDate(s.periodStart, locale)} –{" "}
                    {fmtDate(s.periodEnd, locale)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-dim">{t("strategyCard.asset")}</dt>
                  <dd className="figure">{s.asset}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-dim">{t("strategyCard.benchmark")}</dt>
                  <dd className="figure">{s.benchmark}</dd>
                </div>
              </dl>
              <Link
                href={`/performance/${s.slug}`}
                className="mt-5 inline-flex items-center gap-2 text-[13px] font-medium underline-offset-4 hover:underline"
              >
                {tc("viewDetails")} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
