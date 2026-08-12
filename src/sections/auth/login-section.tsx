"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUser, useLogin } from "@/features/auth/hooks";
import { loginSchema, type LoginValues } from "@/features/auth/schemas";
import { errorMessage } from "@/lib/api-client";
import { useSlowRequest } from "@/lib/hooks/use-slow-request";
import { AuthCard } from "@/sections/auth/components/auth-card";

export function LoginSection() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const login = useLogin();
  const signingInSlowly = useSlowRequest(login.isPending);

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <AuthCard
      title="Sign in"
      description="Enter your credentials to access the portal."
      footer="Access is invite-only. Ask a superadmin to send you an invitation."
    >
      <form
        onSubmit={handleSubmit((values) => login.mutate(values))}
        className="space-y-4"
        noValidate
      >
        {login.isError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{errorMessage(login.error, "Unable to sign in. Please try again.")}</span>
          </div>
        ) : null}

        <FormField label="Email" htmlFor="email" error={errors.email?.message} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          required
        >
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
        </FormField>

        <Button type="submit" className="w-full" loading={login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>

        {signingInSlowly ? (
          <p className="text-center text-xs text-muted-foreground" aria-live="polite">
            The server is starting up after a period of inactivity. This can take up to a
            minute.
          </p>
        ) : null}
      </form>
    </AuthCard>
  );
}
