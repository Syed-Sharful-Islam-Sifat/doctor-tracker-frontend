"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { statsApi } from "./api";

export function useStatsOverview() {
  return useQuery({
    queryKey: queryKeys.stats.overview(),
    queryFn: statsApi.overview,
    refetchOnWindowFocus: true,
  });
}
