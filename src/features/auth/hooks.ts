"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { queryKeys } from "@/lib/query-keys";
import type { CurrentUser } from "@/lib/types";
import { authApi } from "./api";

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: authApi.me,
    retry: false,
    staleTime: 5 * 60_000,
  });
}

export function useIsSuperadmin() {
  const { data } = useCurrentUser();
  return data?.role === "superadmin";
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (user: CurrentUser) => {
      queryClient.setQueryData(queryKeys.auth.me(), user);
      router.replace("/dashboard");
    },
  });
}

export function useAcceptInvite() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.acceptInvite,
    onSuccess: (user: CurrentUser) => {
      queryClient.setQueryData(queryKeys.auth.me(), user);
      router.replace("/dashboard");
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });
}
