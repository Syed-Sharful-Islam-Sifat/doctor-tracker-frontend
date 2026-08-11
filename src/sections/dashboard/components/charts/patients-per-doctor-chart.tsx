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

import { patientsPerDoctorSeries } from "@/features/stats/transforms";
import type { StatsOverview } from "@/lib/types";
import {
  AXIS_TICK,
  ChartEmpty,
  ChartTooltip,
  SEQUENTIAL_COLOR,
} from "../chart-primitives";

export function PatientsPerDoctorChart({ stats }: { stats: StatsOverview }) {
  const data = useMemo(() => patientsPerDoctorSeries(stats), [stats]);

  if (data.length === 0) {
    return <ChartEmpty message="No doctors with patients yet." />;
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(280, data.length * 32)}>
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
          width={128}
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
          tickFormatter={(value: string) =>
            value.length > 18 ? `${value.slice(0, 17)}…` : value
          }
        />
        <Tooltip
          cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          content={
            <ChartTooltip
              title={(item) => String(item.payload?.name ?? "")}
              render={(item) => (
                <>
                  <p className="text-muted-foreground">
                    {String(item.payload?.specialization ?? "")}
                  </p>
                  <p className="font-medium text-popover-foreground">
                    {String(item.payload?.patientCount ?? 0)} patients
                  </p>
                </>
              )}
            />
          }
        />
        <Bar
          dataKey="patientCount"
          fill={SEQUENTIAL_COLOR}
          radius={[0, 4, 4, 0]}
          barSize={14}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
