"use client";

import dynamic from "next/dynamic";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/features/auth/hooks";
import { useStatsOverview } from "@/features/stats/hooks";
import { ChartCard, ChartSkeleton } from "./components/chart-card";
import { DashboardStats, DashboardStatsSkeleton } from "./components/dashboard-stats";

const PatientsPerDoctorChart = dynamic(
  () => import("./components/charts/patients-per-doctor-chart").then((m) => m.PatientsPerDoctorChart),
  { ssr: false, loading: () => <Skeleton className="h-[320px] w-full rounded-lg" /> },
);

const PatientTrendChart = dynamic(
  () => import("./components/charts/patient-trend-chart").then((m) => m.PatientTrendChart),
  { ssr: false, loading: () => <Skeleton className="h-[280px] w-full rounded-lg" /> },
);

const ConditionDonutChart = dynamic(
  () => import("./components/charts/condition-donut-chart").then((m) => m.ConditionDonutChart),
  { ssr: false, loading: () => <Skeleton className="h-[300px] w-full rounded-lg" /> },
);

const SpecializationChart = dynamic(
  () => import("./components/charts/specialization-chart").then((m) => m.SpecializationChart),
  { ssr: false, loading: () => <Skeleton className="h-[260px] w-full rounded-lg" /> },
);

const GenderSplit = dynamic(
  () => import("./components/gender-split").then((m) => m.GenderSplit),
  { ssr: false, loading: () => <Skeleton className="h-[180px] w-full rounded-lg" /> },
);

export function DashboardSection() {
  const { data: user } = useCurrentUser();
  const { data: stats, isPending, isError, error, refetch } = useStatsOverview();

  const firstName = user?.name?.split(" ")[0];

  return (
    <>
      <PageHeader
        title={firstName ? `Welcome back, ${firstName}` : "Dashboard"}
        description="Practice activity at a glance — registrations, patient load and case mix."
      />

      {isError ? (
        <Card>
          <ErrorState error={error} onRetry={() => refetch()} />
        </Card>
      ) : isPending || !stats ? (
        <DashboardLoading />
      ) : (
        <div className="space-y-6">
          <DashboardStats stats={stats} />

          <ChartCard
            title="New patient registrations"
            description="Daily registrations over the last 30 days."
          >
            <PatientTrendChart stats={stats} />
          </ChartCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Patient load by doctor"
              description="The ten doctors carrying the most patients."
            >
              <PatientsPerDoctorChart stats={stats} />
            </ChartCard>

            <ChartCard
              title="Case mix"
              description="How patients are distributed across conditions."
            >
              <ConditionDonutChart stats={stats} />
            </ChartCard>

            <ChartCard
              title="Doctors by specialization"
              description="Coverage across the practice."
            >
              <SpecializationChart stats={stats} />
            </ChartCard>

            <ChartCard title="Patients by gender" description="Share of all patients.">
              <GenderSplit stats={stats} />
            </ChartCard>
          </div>
        </div>
      )}
    </>
  );
}

function DashboardLoading() {
  return (
    <div className="space-y-6">
      <DashboardStatsSkeleton />
      <ChartSkeleton height={280} />
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartSkeleton height={320} />
        <ChartSkeleton height={300} />
        <ChartSkeleton height={260} />
        <ChartSkeleton height={180} />
      </div>
    </div>
  );
}
