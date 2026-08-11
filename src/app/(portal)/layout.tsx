import type { ReactNode } from "react";

import { AuthGuard } from "@/features/auth/components/auth-guard";
import { PortalShell } from "@/sections/portal/portal-shell";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <PortalShell>{children}</PortalShell>
    </AuthGuard>
  );
}
