import { TrendingUp } from "lucide-react";
import type * as React from "react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  delta?: { value: number; label: string };
  hint?: string;
  className?: string;
}

export function StatCard({ label, value, icon, delta, hint, className }: StatCardProps) {
  return (
    <Card className={cn("flex flex-col gap-3 p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-4">
          {icon}
        </span>
      </div>

      <p className="text-3xl font-semibold tabular-nums tracking-tight">{value}</p>

      {delta && delta.value > 0 ? (
        <p className="flex items-center gap-1 text-xs font-medium text-success">
          <TrendingUp className="size-3.5" aria-hidden />
          <span>
            +{delta.value} {delta.label}
          </span>
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {delta ? `No change ${delta.label}` : " "}
        </p>
      )}
    </Card>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="size-8 rounded-lg" />
      </div>
      <Skeleton className="h-9 w-20" />
      <Skeleton className="h-3 w-28" />
    </Card>
  );
}
