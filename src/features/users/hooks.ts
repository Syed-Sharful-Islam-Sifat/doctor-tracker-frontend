"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useMemo } from "react";

import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { useListParams } from "@/lib/hooks/use-list-params";
import { invalidateUsers } from "@/lib/query-invalidation";
import { queryKeys } from "@/lib/query-keys";
import type { UserListParams } from "@/lib/types";
import { usersApi, type InvitePayload } from "./api";

export function useUserListParams(): UserListParams {
  const { get, getNumber } = useListParams();

  const page = getNumber("page", 1);
  const limit = getNumber("limit", DEFAULT_PAGE_SIZE);
  const search = get("search");
  const status = get("status");
  const role = get("role");

  return useMemo(
    () => ({ page, limit, search, status, role }),
    [page, limit, search, status, role],
  );
}

export function useUsers(params: UserListParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: () => usersApi.list(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useInviteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: InvitePayload) => usersApi.invite(payload),
    onSuccess: () => invalidateUsers(queryClient),
  });
}

export function useResendInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.resendInvite(id),
    onSuccess: () => invalidateUsers(queryClient),
  });
}

export function useRemoveUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onSuccess: () => invalidateUsers(queryClient),
  });
}
