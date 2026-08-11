import type { Metadata } from "next";

import { DashboardSection } from "@/sections/dashboard/dashboard-section";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Practice analytics: registrations, patient load and case mix.",
};

export default function DashboardPage() {
  return <DashboardSection />;
}
