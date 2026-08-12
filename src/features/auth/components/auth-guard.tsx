"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useCurrentUser } from "@/features/auth/hooks";
import { isApiError } from "@/lib/api-client";
import { useSlowRequest } from "@/lib/hooks/use-slow-request";
import { PortalSkeleton } from "@/sections/portal/components/portal-skeleton";
import {
  ServerUnreachable,
  ServerWaking,
} from "@/sections/portal/components/server-status";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, isPending, isError, error, refetch, isFetching } = useCurrentUser();

  const unauthenticated = isError && isApiError(error) && error.status === 401;
  const waking = useSlowRequest(isPending);

  useEffect(() => {
    if (unauthenticated) router.replace("/login");
  }, [unauthenticated, router]);

  if (isError && !unauthenticated) {
    return (
      <ServerUnreachable error={error} onRetry={() => refetch()} retrying={isFetching} />
    );
  }

  if (isPending && waking) {
    return <ServerWaking />;
  }

  if (isPending || !user) {
    return <PortalSkeleton />;
  }

  return <>{children}</>;
}
