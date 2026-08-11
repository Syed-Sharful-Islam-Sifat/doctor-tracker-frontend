import type { StatsOverview } from "@/lib/types";

export interface TrendPoint {
  date: string;
  label: string;
  count: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function toISODate(value: Date) {
  return value.toISOString().slice(0, 10);
}

export function fillTrendGaps(
  trend: StatsOverview["patientTrend"] | undefined,
  days = 30,
): TrendPoint[] {
  const counts = new Map<string, number>();
  for (const point of trend ?? []) {
    counts.set(point.date.slice(0, 10), point.count);
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const series: TrendPoint[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(today.getTime() - offset * DAY_MS);
    const iso = toISODate(date);
    series.push({
      date: iso,
      label: new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(date),
      count: counts.get(iso) ?? 0,
    });
  }

  return series;
}

export interface CategorySlice {
  name: string;
  value: number;
  share: number;
}

export function toCategorySlices(
  input: { name: string; count: number }[] | undefined,
): CategorySlice[] {
  const rows = input ?? [];
  const total = rows.reduce((sum, row) => sum + row.count, 0);

  return rows
    .map((row) => ({
      name: row.name,
      value: row.count,
      share: total > 0 ? row.count / total : 0,
    }))
    .sort((a, b) => b.value - a.value);
}

export function foldTail(slices: CategorySlice[], max = 8): CategorySlice[] {
  if (slices.length <= max) return slices;

  const head = slices.slice(0, max - 1);
  const tail = slices.slice(max - 1);

  return [
    ...head,
    {
      name: "Other",
      value: tail.reduce((sum, slice) => sum + slice.value, 0),
      share: tail.reduce((sum, slice) => sum + slice.share, 0),
    },
  ];
}

export function conditionSlices(stats: StatsOverview | undefined) {
  return toCategorySlices(
    stats?.conditionDistribution?.map((row) => ({
      name: row.condition,
      count: row.count,
    })),
  );
}

export function specializationSlices(stats: StatsOverview | undefined) {
  return toCategorySlices(
    stats?.specializationDistribution?.map((row) => ({
      name: row.specialization,
      count: row.count,
    })),
  );
}

export function genderSlices(stats: StatsOverview | undefined) {
  return toCategorySlices(
    stats?.genderDistribution?.map((row) => ({
      name: row.gender,
      count: row.count,
    })),
  );
}

export function patientsPerDoctorSeries(stats: StatsOverview | undefined) {
  return (stats?.patientsPerDoctor ?? [])
    .slice()
    .sort((a, b) => a.patientCount - b.patientCount)
    .map((doctor) => ({
      id: doctor._id,
      name: doctor.name,
      specialization: doctor.specialization,
      patientCount: doctor.patientCount,
    }));
}
