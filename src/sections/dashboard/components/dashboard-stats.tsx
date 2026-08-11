"use client";

import { Activity, Stethoscope, TrendingUp, UserRound } from "lucide-react";

import { StatCard, StatCardSkeleton } from "@/components/shared/stat-card";
import type { StatsOverview } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

export function DashboardStats({ stats }: { stats: StatsOverview }) {
  const { totals } = stats;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total doctors"
        value={formatNumber(totals.doctors)}
        icon={<Stethoscope />}
        delta={{ value: totals.newDoctorsThisWeek, label: "this week" }}
      />
      <StatCard
        label="Total patients"
        value={formatNumber(totals.patients)}
        icon={<UserRound />}
        delta={{ value: totals.newPatientsThisWeek, label: "this week" }}
      />
      <StatCard
        label="Avg patients / doctor"
        value={
          Number.isFinite(totals.avgPatientsPerDoctor)
            ? totals.avgPatientsPerDoctor.toFixed(1)
            : "—"
        }
        icon={<Activity />}
        hint="Across all registered doctors"
      />
      <StatCard
        label="New this week"
        value={formatNumber(totals.newDoctorsThisWeek + totals.newPatientsThisWeek)}
        icon={<TrendingUp />}
        hint={`${totals.newDoctorsThisWeek} doctors · ${totals.newPatientsThisWeek} patients`}
      />
    </div>
  );
}

export function DashboardStatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  );
}
