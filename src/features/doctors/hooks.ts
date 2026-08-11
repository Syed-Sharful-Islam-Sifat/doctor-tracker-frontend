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
import { invalidateDoctors, invalidatePatients } from "@/lib/query-invalidation";
import { queryKeys } from "@/lib/query-keys";
import type {
  DoctorListParams,
  DoctorPatientsParams,
  SortOrder,
} from "@/lib/types";
import { doctorsApi, type DoctorPayload } from "./api";

export function useDoctorListParams(): DoctorListParams {
  const { get, getNumber } = useListParams();

  const page = getNumber("page", 1);
  const limit = getNumber("limit", DEFAULT_PAGE_SIZE);
  const search = get("search");
  const specialization = get("specialization");
  const hospital = get("hospital");
  const dateFrom = get("dateFrom");
  const dateTo = get("dateTo");
  const sortBy = get("sortBy") as DoctorListParams["sortBy"];
  const order = get("order") as SortOrder | undefined;

  return useMemo(
    () => ({ page, limit, search, specialization, hospital, dateFrom, dateTo, sortBy, order }),
    [page, limit, search, specialization, hospital, dateFrom, dateTo, sortBy, order],
  );
}

export function useDoctors(params: DoctorListParams) {
  return useQuery({
    queryKey: queryKeys.doctors.list(params),
    queryFn: () => doctorsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: queryKeys.doctors.detail(id),
    queryFn: () => doctorsApi.detail(id),
    enabled: Boolean(id),
  });
}

export function useDoctorsMeta() {
  return useQuery({
    queryKey: queryKeys.doctors.meta(),
    queryFn: doctorsApi.meta,
    staleTime: 10 * 60_000,
  });
}

export function useDoctorOptions(search: string) {
  return useQuery({
    queryKey: queryKeys.doctors.options(search),
    queryFn: () =>
      doctorsApi.list({ page: 1, limit: 20, search: search || undefined, sortBy: "name", order: "asc" }),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function useDoctorPatientsParams(): DoctorPatientsParams {
  const { get, getNumber } = useListParams();

  const page = getNumber("page", 1);
  const limit = getNumber("limit", DEFAULT_PAGE_SIZE);
  const search = get("search");
  const condition = get("condition");

  return useMemo(() => ({ page, limit, search, condition }), [page, limit, search, condition]);
}

export function useDoctorPatients(id: string, params: DoctorPatientsParams) {
  return useQuery({
    queryKey: queryKeys.doctors.patients(id, params),
    queryFn: () => doctorsApi.patients(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DoctorPayload) => doctorsApi.create(payload),
    onSuccess: () => invalidateDoctors(queryClient),
  });
}

export function useUpdateDoctor(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<DoctorPayload>) => doctorsApi.update(id, payload),
    onSuccess: () => invalidateDoctors(queryClient),
  });
}

export function useDeleteDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => doctorsApi.remove(id),
    onSuccess: () => invalidateDoctors(queryClient),
  });
}

export function useCreateDoctorPatient(doctorId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      doctorsApi.createPatient(doctorId, payload),
    onSuccess: () => invalidatePatients(queryClient),
  });
}
