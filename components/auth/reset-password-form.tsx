"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiPost, usingBackend } from "@/lib/api/fetcher";
import { FieldError } from "@/components/auth/form-utils";

interface FormValues {
  password: string;
  confirmPassword: string;
}

/** Reached from the link in the password-reset email (`?token=`). */
export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [done, setDone] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async ({ password }: FormValues) => {
    setErrorKey(null);
    try {
      if (!usingBackend) {
        setErrorKey("noBackend");
        return;
      }
      await apiPost("/api/v1/auth/reset-password", { token, password });
      setDone(true);
    } catch (error) {
      // An expired or already-used link is the common case here, and the
      // user needs to be told to request a new one
      setErrorKey(
        error instanceof ApiError && error.status === 400
          ? "invalidToken"
          : "generic"
      );
    }
  };

  if (!token) {
    return (
      <div className="border border-border bg-surface p-6" role="alert">
        <p className="text-sm leading-relaxed text-ink">
          {t("errors.invalidToken")}
        </p>
        <Link
          href="/forgot-password"
          className="mt-4 inline-block text-[13px] font-medium underline-offset-4 hover:underline"
        >
          {t("reset.requestNew")} →
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="border border-border bg-surface p-6" role="status">
        <p className="text-sm leading-relaxed text-ink">{t("reset.done")}</p>
        <Link
          href="/login"
          className="mt-4 inline-block text-[13px] font-medium underline-offset-4 hover:underline"
        >
          {t("forgot.backToLogin")} →
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div>
        <Label htmlFor="password">{t("fields.password")}</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          className="mt-2"
          {...register("password", {
            required: t("validation.passwordRequired"),
            minLength: { value: 8, message: t("validation.passwordTooShort") },
          })}
        />
        <FieldError message={errors.password?.message} />
      </div>

      <div>
        <Label htmlFor="confirmPassword">{t("fields.confirmPassword")}</Label>
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          className="mt-2"
          {...register("confirmPassword", {
            required: t("validation.confirmRequired"),
            validate: (v) =>
              v === getValues("password") || t("validation.confirmMismatch"),
          })}
        />
        <FieldError message={errors.confirmPassword?.message} />
      </div>

      {errorKey && (
        <p role="alert" className="text-sm text-negative">
          {t(`errors.${errorKey}`)}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? t("reset.submitting") : t("reset.submit")}
      </Button>
    </form>
  );
}
