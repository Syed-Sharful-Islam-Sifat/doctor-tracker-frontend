"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Check, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAcceptInvite } from "@/features/auth/hooks";
import {
  acceptInviteSchema,
  PASSWORD_REQUIREMENTS,
  type AcceptInviteValues,
} from "@/features/auth/schemas";
import { isApiError } from "@/lib/api-client";
import { AuthCard } from "@/sections/auth/components/auth-card";
import { cn } from "@/lib/utils";

export function AcceptInviteSection() {
  const token = useSearchParams().get("token");
  const acceptInvite = useAcceptInvite();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<AcceptInviteValues>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const password = useWatch({ control, name: "password" });

  if (!token) {
    return (
      <AuthCard
        title="Invitation link incomplete"
        description="This link is missing its invitation token."
      >
        <p className="text-sm text-muted-foreground">
          Open the link exactly as it was sent to you, or ask your administrator to send
          a fresh invitation.
        </p>
        <Button asChild variant="outline" className="mt-4 w-full">
          <Link href="/login">Back to sign in</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Set your password"
      description="Choose a password to activate your account and sign in."
    >
      <form
        onSubmit={handleSubmit((values) =>
          acceptInvite.mutate({ token, password: values.password }),
        )}
        className="space-y-4"
        noValidate
      >
        {acceptInvite.isError ? <InviteError error={acceptInvite.error} /> : null}

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          required
        >
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
        </FormField>

        {}
        <ul className="space-y-1" aria-live="polite">
          {PASSWORD_REQUIREMENTS.map((requirement) => {
            const met = requirement.test(password ?? "");
            return (
              <li
                key={requirement.label}
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  met ? "text-success" : "text-muted-foreground",
                )}
              >
                {met ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <X className="size-3.5" aria-hidden />
                )}
                {requirement.label}
              </li>
            );
          })}
        </ul>

        <FormField
          label="Confirm password"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
          required
        >
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
        </FormField>

        <Button type="submit" className="w-full" loading={acceptInvite.isPending}>
          {acceptInvite.isPending ? "Activating…" : "Activate account"}
        </Button>
      </form>
    </AuthCard>
  );
}

function InviteError({ error }: { error: unknown }) {
  const expired = isApiError(error) && error.code === "INVITE_EXPIRED";
  const message = expired
    ? "This invitation has expired. Ask your administrator to resend it."
    : isApiError(error)
      ? error.message
      : "We could not activate your account. Please try again.";

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </div>
  );
}
