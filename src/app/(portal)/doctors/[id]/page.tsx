import type { Metadata } from "next";
import { Suspense } from "react";

import { TablePageSkeleton } from "@/components/shared/table-page-skeleton";
import { DoctorDetailSection } from "@/sections/doctors/doctor-detail-section";

export const metadata: Metadata = {
  title: "Doctor profile",
};

export default async function DoctorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<TablePageSkeleton />}>
      <DoctorDetailSection doctorId={id} />
    </Suspense>
  );
}
