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
import { invalidatePatients } from "@/lib/query-invalidation";
import { queryKeys } from "@/lib/query-keys";
import type { ApiResult, Patient, PatientListParams, SortOrder } from "@/lib/types";
import { patientsApi, type PatientPayload } from "./api";

export function usePatientListParams(): PatientListParams {
  const { get, getNumber } = useListParams();

  const page = getNumber("page", 1);
  const limit = getNumber("limit", DEFAULT_PAGE_SIZE);
  const search = get("search");
  const condition = get("condition");
  const gender = get("gender");
  const doctorId = get("doctorId");
  const dateFrom = get("dateFrom");
  const dateTo = get("dateTo");
  const sortBy = get("sortBy") as PatientListParams["sortBy"];
  const order = get("order") as SortOrder | undefined;

  return useMemo(
    () => ({ page, limit, search, condition, gender, doctorId, dateFrom, dateTo, sortBy, order }),
    [page, limit, search, condition, gender, doctorId, dateFrom, dateTo, sortBy, order],
  );
}

export function usePatients(params: PatientListParams) {
  return useQuery({
    queryKey: queryKeys.patients.list(params),
    queryFn: () => patientsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useUpdatePatient(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<PatientPayload>) => patientsApi.update(id, payload),
    onSuccess: () => invalidatePatients(queryClient),
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientsApi.remove(id),

    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.patients.all() });

      const snapshot = queryClient.getQueriesData<ApiResult<Patient[]>>({
        queryKey: queryKeys.patients.all(),
      });

      for (const [key, value] of snapshot) {
        if (!value?.data) continue;
        queryClient.setQueryData<ApiResult<Patient[]>>(key, {
          ...value,
          data: value.data.filter((patient) => patient._id !== id),
          meta: value.meta
            ? { ...value.meta, total: Math.max(0, value.meta.total - 1) }
            : undefined,
        });
      }

      return { snapshot };
    },

    onError: (_error, _id, context) => {
      for (const [key, value] of context?.snapshot ?? []) {
        queryClient.setQueryData(key, value);
      }
    },

    onSettled: () => invalidatePatients(queryClient),
  });
}
