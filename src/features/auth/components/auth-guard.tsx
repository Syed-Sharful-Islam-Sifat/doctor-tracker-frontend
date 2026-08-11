"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { PortalSkeleton } from "@/sections/portal/components/portal-skeleton";
import { useCurrentUser } from "@/features/auth/hooks";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, isPending, isError } = useCurrentUser();

  useEffect(() => {
    if (isError) router.replace("/login");
  }, [isError, router]);

  if (isPending || isError || !user) {
    return <PortalSkeleton />;
  }

  return <>{children}</>;
}
