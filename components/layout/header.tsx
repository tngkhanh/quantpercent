"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { AuthNav } from "@/components/auth/auth-nav";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "market", href: "/market-intelligence" },
  { key: "models", href: "/models" },
  { key: "performance", href: "/performance" },
  { key: "about", href: "/about" },
] as const;

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Lock body scroll while the drawer is open (links close it on click)
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="container-qp flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          className="flex items-baseline gap-2 text-[15px] font-semibold tracking-[-0.01em]"
        >
          <span className="figure text-lg" aria-hidden="true">
            %
          </span>
          Quant Percent
        </Link>

        <nav className="hidden items-center gap-7 desk:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-[13px] font-medium tracking-[0.02em] transition-colors",
                  active ? "text-foreground" : "text-dim hover:text-foreground"
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
          <Link
            href="/contact"
            className={cn(
              "text-[13px] font-medium tracking-[0.02em] transition-colors",
              pathname.startsWith("/contact")
                ? "text-foreground"
                : "text-dim hover:text-foreground"
            )}
          >
            {t("contact")}
          </Link>
          <AuthNav />
          <LanguageSwitcher />
        </nav>

        <button
          type="button"
          className="desk:hidden"
          aria-label={open ? t("closeMenu") : t("openMenu")}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Full-screen mobile drawer (§6) */}
      {open && (
        <nav
          className="fixed inset-x-0 bottom-0 top-16 z-50 flex flex-col overflow-y-auto bg-background desk:hidden"
          aria-label="Mobile"
        >
          <div className="container-qp flex flex-1 flex-col py-6">
            {[{ key: "home", href: "/" } as const, ...NAV_ITEMS].map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-border py-5 text-xl font-medium tracking-[-0.01em]"
              >
                {t(item.key)}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="border-b border-border py-5 text-xl font-medium tracking-[-0.01em]"
            >
              {t("contact")}
            </Link>
            <AuthNav variant="mobile" onNavigate={() => setOpen(false)} />
            <div className="py-6">
              <LanguageSwitcher />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
