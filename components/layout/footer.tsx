import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { usingMockData } from "@/lib/runtime-mode";

const NAV_LINKS = [
  { key: "market", href: "/market-intelligence" },
  { key: "models", href: "/models" },
  { key: "performance", href: "/performance" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
] as const;

export async function Footer() {
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const tCommon = await getTranslations("common");

  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-qp py-14">
        <div className="grid gap-10 desk:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="flex items-baseline gap-2 text-[15px] font-semibold">
              <span className="figure text-lg" aria-hidden="true">
                %
              </span>
              Quant Percent
            </p>
            <p className="mt-3 text-[15px] text-ink">{t("tagline")}</p>
            <p className="figure mt-2 text-[13px] text-dim">{t("philosophy")}</p>
          </div>
          <nav aria-label={t("nav")}>
            <p className="eyebrow">{t("nav")}</p>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((l) => (
                <li key={l.key}>
                  <Link
                    href={l.href}
                    className="text-[13px] text-dim transition-colors hover:text-foreground"
                  >
                    {tNav(l.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t("legalNav")}>
            <p className="eyebrow">{t("legalNav")}</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  href="/legal"
                  className="text-[13px] text-dim transition-colors hover:text-foreground"
                >
                  {t("legal")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-[13px] text-dim transition-colors hover:text-foreground"
                >
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/system-status"
                  className="text-[13px] text-dim transition-colors hover:text-foreground"
                >
                  {t("systemStatus")}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <p className="max-w-3xl text-xs leading-relaxed text-dim">
            {t("disclaimer")}
          </p>
          {/* Only true while the site serves fabricated market data */}
          {usingMockData && (
            <p className="mt-3 max-w-3xl text-xs leading-relaxed text-dim">
              {tCommon("mockNotice")}
            </p>
          )}
          <p className="mt-6 text-xs text-dim">
            {t("copyright", { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  );
}
