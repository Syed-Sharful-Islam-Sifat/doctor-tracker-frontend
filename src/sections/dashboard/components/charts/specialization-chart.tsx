"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { specializationSlices } from "@/features/stats/transforms";
import type { StatsOverview } from "@/lib/types";
import {
  AXIS_TICK,
  ChartEmpty,
  ChartTooltip,
  SEQUENTIAL_COLOR,
} from "../chart-primitives";

export function SpecializationChart({ stats }: { stats: StatsOverview }) {
  const data = useMemo(
    () => specializationSlices(stats).slice().reverse(),
    [stats],
  );

  if (data.length === 0) {
    return <ChartEmpty message="No specialization data yet." />;
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(240, data.length * 32)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 28, bottom: 4, left: 4 }}
        barCategoryGap={6}
      >
        <CartesianGrid horizontal={false} stroke="var(--chart-grid)" strokeDasharray="3 3" />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={120}
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          content={
            <ChartTooltip
              title={(item) => String(item.payload?.name ?? "")}
              render={(item) => (
                <p className="font-medium text-popover-foreground">
                  {String(item.value ?? 0)} doctors
                </p>
              )}
            />
          }
        />
        <Bar dataKey="value" fill={SEQUENTIAL_COLOR} radius={[0, 4, 4, 0]} barSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}
