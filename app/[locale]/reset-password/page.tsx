import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { SkeletonLoader } from "@/components/states/skeleton-loader";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta.resetPassword" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates(locale, "/reset-password"),
    robots: { index: false, follow: false },
  };
}

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");

  return (
    <AuthShell
      title={t("reset.title")}
      description={t("reset.description")}
      footer={
        <p>
          <Link
            href="/login"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {t("forgot.backToLogin")}
          </Link>
        </p>
      }
    >
      <Suspense fallback={<SkeletonLoader rows={3} />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
