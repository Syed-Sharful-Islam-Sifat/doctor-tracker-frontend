"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { fillTrendGaps } from "@/features/stats/transforms";
import type { StatsOverview } from "@/lib/types";
import { AXIS_TICK, ChartTooltip, SEQUENTIAL_COLOR } from "../chart-primitives";

export function PatientTrendChart({ stats }: { stats: StatsOverview }) {
  const data = useMemo(() => fillTrendGaps(stats.patientTrend, 30), [stats.patientTrend]);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -16 }}>
        <defs>
          <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SEQUENTIAL_COLOR} stopOpacity={0.28} />
            <stop offset="100%" stopColor={SEQUENTIAL_COLOR} stopOpacity={0.02} />
          </linearGradient>
        </defs>

        <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 3" />
        <XAxis
          dataKey="label"
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
          minTickGap={28}
        />
        <YAxis
          allowDecimals={false}
          width={44}
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ stroke: "var(--chart-axis)", strokeDasharray: "3 3" }}
          content={
            <ChartTooltip
              render={(item) => (
                <p className="font-medium text-popover-foreground">
                  {String(item.value ?? 0)}{" "}
                  {item.value === 1 ? "registration" : "registrations"}
                </p>
              )}
            />
          }
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke={SEQUENTIAL_COLOR}
          strokeWidth={2}
          fill="url(#trend-fill)"
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
