import type { Metadata } from "next";
import { Suspense } from "react";

import { TablePageSkeleton } from "@/components/shared/table-page-skeleton";
import { PatientsSection } from "@/sections/patients/patients-section";

export const metadata: Metadata = {
  title: "Patients",
  description: "Search, filter and reassign patients across the practice.",
};

export default function PatientsPage() {
  return (
    <Suspense fallback={<TablePageSkeleton />}>
      <PatientsSection />
    </Suspense>
  );
}
