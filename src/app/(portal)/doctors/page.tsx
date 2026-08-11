import type { Metadata } from "next";
import { Suspense } from "react";

import { TablePageSkeleton } from "@/components/shared/table-page-skeleton";
import { DoctorsSection } from "@/sections/doctors/doctors-section";

export const metadata: Metadata = {
  title: "Doctors",
  description: "Browse, filter and manage every doctor in the practice.",
};

export default function DoctorsPage() {
  return (
    <Suspense fallback={<TablePageSkeleton />}>
      <DoctorsSection />
    </Suspense>
  );
}
