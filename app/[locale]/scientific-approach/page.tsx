import type { Metadata } from "next";
import { localeAlternates } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Reveal } from "@/components/reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta.approach" });
  return { title: t("title"), description: t("description"), alternates: localeAlternates(locale, "/scientific-approach") };
}

const SECTION_KEYS = [
  "data",
  "hypothesis",
  "modeling",
  "validation",
  "simulation",
  "deployment",
] as const;

/** Scientific approach page (§11). */
export default async function ApproachPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("approach");

  return (
    <main className="container-qp section-pad">
      <h1 className="title-lg max-w-3xl">{t("title")}</h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink">
        {t("intro")}
      </p>

      <div className="mt-16 grid gap-px overflow-hidden border border-border bg-border desk:grid-cols-2">
        {SECTION_KEYS.map((key, i) => {
          const items = t.raw(`sections.${key}.items`) as string[];
          return (
            <section key={key} className="bg-background p-8">
              <Reveal index={i}>
                <p className="figure text-xs text-dim">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="title-md mt-3">{t(`sections.${key}.title`)}</h2>
                <ul className="mt-5 space-y-2 text-[15px] text-ink">
                  {items.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span aria-hidden="true" className="figure text-dim">
                        —
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>
          );
        })}
      </div>
    </main>
  );
}
