"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

export type ParamPatch = Record<string, string | number | undefined | null>;

export function useListParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const get = useCallback(
    (key: string) => searchParams.get(key) ?? undefined,
    [searchParams],
  );

  const getNumber = useCallback(
    (key: string, fallback: number) => {
      const raw = searchParams.get(key);
      const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
    },
    [searchParams],
  );

  const setParams = useCallback(
    (patch: ParamPatch) => {
      const next = new URLSearchParams(searchParams.toString());
      const changesFilter = Object.keys(patch).some((key) => key !== "page");

      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined || value === null || value === "") {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }

      if (changesFilter && !("page" in patch)) next.delete("page");

      const queryString = next.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const clearParams = useCallback(
    (keys: string[]) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const key of keys) next.delete(key);
      next.delete("page");
      const queryString = next.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const hasFilters = useMemo(() => {
    const ignored = new Set(["page", "limit", "sortBy", "order"]);
    for (const key of searchParams.keys()) {
      if (!ignored.has(key)) return true;
    }
    return false;
  }, [searchParams]);

  return { get, getNumber, setParams, clearParams, hasFilters, searchParams };
}
