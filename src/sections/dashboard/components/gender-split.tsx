"use client";

import { useMemo } from "react";

import { genderSlices } from "@/features/stats/transforms";
import { GENDER_LABELS, type Gender } from "@/lib/constants";
import type { StatsOverview } from "@/lib/types";
import { formatNumber } from "@/lib/utils";
import { ChartEmpty, ChartLegend, SERIES_COLORS } from "./chart-primitives";

export function GenderSplit({ stats }: { stats: StatsOverview }) {
  const slices = useMemo(() => genderSlices(stats), [stats]);

  const items = useMemo(
    () =>
      slices.map((slice, index) => ({
        name: GENDER_LABELS[slice.name as Gender] ?? slice.name,
        value: slice.value,
        share: slice.share,
        color: SERIES_COLORS[index],
      })),
    [slices],
  );

  const total = useMemo(
    () => slices.reduce((sum, slice) => sum + slice.value, 0),
    [slices],
  );

  if (total === 0) {
    return <ChartEmpty message="No gender data yet." />;
  }

  return (
    <div className="space-y-4">
      <p className="text-3xl font-semibold tracking-tight">{formatNumber(total)}</p>

      {}
      <div
        className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full"
        role="img"
        aria-label={items
          .map((item) => `${item.name}: ${item.value}`)
          .join(", ")}
      >
        {items.map((item) => (
          <span
            key={item.name}
            className="h-full first:rounded-l-full last:rounded-r-full"
            style={{
              width: `${Math.max(item.share * 100, 1)}%`,
              background: item.color,
            }}
          />
        ))}
      </div>

      <ChartLegend items={items} className="sm:grid-cols-1" />
    </div>
  );
}
