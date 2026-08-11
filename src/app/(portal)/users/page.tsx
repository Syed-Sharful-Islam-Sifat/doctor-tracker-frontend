import type { Metadata } from "next";
import { Suspense } from "react";

import { TablePageSkeleton } from "@/components/shared/table-page-skeleton";
import { UsersSection } from "@/sections/users/users-section";

export const metadata: Metadata = {
  title: "Team",
  description: "Invite and manage portal administrators.",
};

export default function UsersPage() {
  return (
    <Suspense fallback={<TablePageSkeleton rows={5} />}>
      <UsersSection />
    </Suspense>
  );
}
