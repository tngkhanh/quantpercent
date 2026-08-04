"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { SkeletonLoader } from "@/components/states/skeleton-loader";
import { apiPost, usingBackend } from "@/lib/api/fetcher";

type State = "verifying" | "done" | "failed";

/** Reached from the link in the verification email (`?token=`). */
export function VerifyEmailPanel() {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  // A missing token is knowable during render, so start in the final
  // state rather than setting it from an effect
  const cannotVerify = !token || !usingBackend;
  const [state, setState] = useState<State>(
    cannotVerify ? "failed" : "verifying"
  );

  useEffect(() => {
    if (cannotVerify) return;
    let cancelled = false;
    apiPost("/api/v1/auth/verify-email", { token })
      .then(() => !cancelled && setState("done"))
      .catch(() => !cancelled && setState("failed"));
    return () => {
      cancelled = true;
    };
  }, [token, cannotVerify]);

  if (state === "verifying") {
    return <SkeletonLoader rows={3} />;
  }

  return (
    <div
      className="border border-border bg-surface p-6"
      role={state === "done" ? "status" : "alert"}
    >
      <p className="text-sm leading-relaxed text-ink">
        {state === "done" ? t("verify.done") : t("errors.invalidToken")}
      </p>
      <Link
        href={state === "done" ? "/models" : "/login"}
        className="mt-4 inline-block text-[13px] font-medium underline-offset-4 hover:underline"
      >
        {state === "done" ? t("verify.continue") : t("forgot.backToLogin")} →
      </Link>
    </div>
  );
}
