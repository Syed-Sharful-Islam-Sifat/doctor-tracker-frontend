import { Activity } from "lucide-react";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-muted/40 p-4">
      <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Activity className="size-5" aria-hidden />
        </span>
        Doctor Tracker
      </div>

      <Card className="w-full max-w-sm p-6 shadow-lg">
        <div className="mb-6 space-y-1.5">
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {children}
      </Card>

      {footer ? (
        <p className="max-w-sm text-center text-xs text-muted-foreground">{footer}</p>
      ) : null}
    </div>
  );
}
