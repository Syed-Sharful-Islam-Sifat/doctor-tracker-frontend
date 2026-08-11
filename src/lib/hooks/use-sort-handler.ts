"use client";

import { useCallback } from "react";

import { useListParams } from "./use-list-params";
import type { SortOrder } from "../types";

export function useSortHandler(ascendingByDefault: readonly string[] = ["name"]) {
  const { get, setParams } = useListParams();

  const sortBy = get("sortBy");
  const order = get("order") as SortOrder | undefined;

  const onSortChange = useCallback(
    (key: string) => {
      if (sortBy === key) {
        setParams({ order: order === "asc" ? "desc" : "asc" });
        return;
      }
      setParams({
        sortBy: key,
        order: ascendingByDefault.includes(key) ? "asc" : "desc",
      });
    },
    [ascendingByDefault, order, setParams, sortBy],
  );

  return { sortBy, order, onSortChange };
}
