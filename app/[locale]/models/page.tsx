import type { Metadata } from "next";
import { localeAlternates } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  publicModels,
  type ModelCategory,
  type ModelStatus,
} from "@/config/models";
import { Link } from "@/i18n/navigation";
import { DisclosureBanner } from "@/components/layout/disclosure-banner";
import { ModelCard } from "@/components/models/model-card";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta.models" });
  return { title: t("title"), description: t("description"), alternates: localeAlternates(locale, "/models") };
}

const MARKETS = ["VNINDEX", "VN30", "VN30F1M"] as const;
const CATEGORIES: ModelCategory[] = [
  "forecasting",
  "regime",
  "trading_system",
  "ranking",
  "volatility",
  "risk",
];
const STATUSES: ModelStatus[] = [
  "active",
  "paper_trading",
  "experimental",
  "archived",
];

interface Filters {
  market?: string;
  category?: string;
  status?: string;
}

function filterHref(current: Filters, patch: Filters) {
  const next = { ...current, ...patch };
  const params = new URLSearchParams();
  if (next.market) params.set("market", next.market);
  if (next.category) params.set("category", next.category);
  if (next.status) params.set("status", next.status);
  const qs = params.toString();
  return qs ? `/models?${qs}` : "/models";
}

function Chip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "border px-3 py-1.5 text-[12px] font-medium transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border text-dim hover:border-foreground hover:text-foreground"
      )}
    >
      {children}
    </Link>
  );
}

/** Models catalogue (§9.1) — filterable by market, problem type and status. */
export default async function ModelsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Filters>;
}) {
  const { locale } = await params;
  const filters = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("models");
  const tc = await getTranslations("common");

  const models = publicModels().filter(
    (m) =>
      (!filters.market || m.markets.includes(filters.market)) &&
      (!filters.category || m.category === filters.category) &&
      (!filters.status || m.status === filters.status)
  );

  return (
    <main>
      <DisclosureBanner variant="mock" />
      <div className="container-qp py-12 desk:py-16">
        <h1 className="title-lg">{t("title")}</h1>
        <p className="mt-4 max-w-2xl text-ink">{t("description")}</p>

        <div className="mt-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-24 shrink-0 text-xs font-medium uppercase tracking-[0.08em] text-dim">
              {t("filters.market")}
            </span>
            <Chip href={filterHref(filters, { market: undefined })} active={!filters.market}>
              {tc("all")}
            </Chip>
            {MARKETS.map((m) => (
              <Chip
                key={m}
                href={filterHref(filters, { market: m })}
                active={filters.market === m}
              >
                {m}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-24 shrink-0 text-xs font-medium uppercase tracking-[0.08em] text-dim">
              {t("filters.category")}
            </span>
            <Chip href={filterHref(filters, { category: undefined })} active={!filters.category}>
              {tc("all")}
            </Chip>
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                href={filterHref(filters, { category: c })}
                active={filters.category === c}
              >
                {t(`categories.${c}`)}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-24 shrink-0 text-xs font-medium uppercase tracking-[0.08em] text-dim">
              {t("filters.status")}
            </span>
            <Chip href={filterHref(filters, { status: undefined })} active={!filters.status}>
              {tc("all")}
            </Chip>
            {STATUSES.map((s) => (
              <Chip
                key={s}
                href={filterHref(filters, { status: s })}
                active={filters.status === s}
              >
                {tc(`modelStatus.${s}`)}
              </Chip>
            ))}
          </div>
        </div>

        {models.length === 0 ? (
          <p className="mt-10 border border-border bg-surface p-6 text-sm text-dim">
            {tc("dataState.empty")}
          </p>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 desk:grid-cols-3">
            {models.map((m) => (
              <ModelCard key={m.slug} model={m} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
