import type { Metadata } from "next";
import { Suspense } from "react";

import { PortalSkeleton } from "@/sections/portal/components/portal-skeleton";
import { AcceptInviteSection } from "@/sections/auth/accept-invite-section";

export const metadata: Metadata = {
  title: "Accept invitation",
};

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<PortalSkeleton />}>
      <AcceptInviteSection />
    </Suspense>
  );
}
