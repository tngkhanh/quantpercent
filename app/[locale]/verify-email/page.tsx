import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { VerifyEmailPanel } from "@/components/auth/verify-email-panel";
import { SkeletonLoader } from "@/components/states/skeleton-loader";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta.verifyEmail" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates(locale, "/verify-email"),
    robots: { index: false, follow: false },
  };
}

export default async function VerifyEmailPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");

  return (
    <AuthShell title={t("verify.title")} description={t("verify.description")}>
      <Suspense fallback={<SkeletonLoader rows={3} />}>
        <VerifyEmailPanel />
      </Suspense>
    </AuthShell>
  );
}
