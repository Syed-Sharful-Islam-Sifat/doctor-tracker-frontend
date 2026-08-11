"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { conditionSlices, foldTail } from "@/features/stats/transforms";
import type { StatsOverview } from "@/lib/types";
import { formatNumber } from "@/lib/utils";
import {
  ChartEmpty,
  ChartLegend,
  ChartTooltip,
  SERIES_COLORS,
} from "../chart-primitives";

export function ConditionDonutChart({ stats }: { stats: StatsOverview }) {
  const slices = useMemo(
    () => foldTail(conditionSlices(stats), SERIES_COLORS.length),
    [stats],
  );

  const total = useMemo(
    () => slices.reduce((sum, slice) => sum + slice.value, 0),
    [slices],
  );

  const legend = useMemo(
    () =>
      slices.map((slice, index) => ({
        name: slice.name,
        value: slice.value,
        color: SERIES_COLORS[index],
      })),
    [slices],
  );

  if (slices.length === 0) {
    return <ChartEmpty message="No condition data yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
            >
              {slices.map((slice, index) => (
                <Cell key={slice.name} fill={SERIES_COLORS[index]} />
              ))}
            </Pie>
            <Tooltip
              content={
                <ChartTooltip
                  title={(item) => String(item.payload?.name ?? "")}
                  render={(item) => {
                    const value = Number(item.value ?? 0);
                    const share = total > 0 ? Math.round((value / total) * 100) : 0;
                    return (
                      <p className="font-medium text-popover-foreground">
                        {formatNumber(value)} patients · {share}%
                      </p>
                    );
                  }}
                />
              }
            />
          </PieChart>
        </ResponsiveContainer>

        {}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight">
            {formatNumber(total)}
          </span>
          <span className="text-xs text-muted-foreground">patients</span>
        </div>
      </div>

      {}
      <ChartLegend items={legend} />
    </div>
  );
}
