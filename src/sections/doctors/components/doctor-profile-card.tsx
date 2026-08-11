import { Building2, CalendarDays, Mail, Phone, Users } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Doctor } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";

export function DoctorProfileCard({ doctor }: { doctor: Doctor }) {
  return (
    <Card className="p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
            {initials(doctor.name)}
          </span>

          <div className="min-w-0 space-y-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{doctor.name}</h2>
              <Badge variant="accent" className="mt-1.5">
                {doctor.specialization}
              </Badge>
            </div>

            <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              <Detail icon={<Building2 />} label="Hospital">
                {doctor.hospital}
              </Detail>
              <Detail icon={<Phone />} label="Phone">
                {doctor.phone}
              </Detail>
              <Detail icon={<Mail />} label="Email">
                <span className="truncate">{doctor.email}</span>
              </Detail>
              <Detail icon={<CalendarDays />} label="Registered">
                {formatDate(doctor.createdAt)}
              </Detail>
            </dl>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3 sm:flex-col sm:gap-1">
          <Users className="size-4 text-muted-foreground sm:hidden" aria-hidden />
          <span className="text-2xl font-semibold tabular-nums">{doctor.patientCount}</span>
          <span className="text-xs text-muted-foreground">
            {doctor.patientCount === 1 ? "patient" : "patients"}
          </span>
        </div>
      </div>
    </Card>
  );
}

function Detail({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="text-muted-foreground [&_svg]:size-3.5" aria-hidden>
        {icon}
      </span>
      <dt className="sr-only">{label}</dt>
      <dd className="min-w-0 truncate text-muted-foreground">{children}</dd>
    </div>
  );
}

export function DoctorProfileCardSkeleton() {
  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-5 w-28" />
          <div className="grid gap-2 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-4 w-40" />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
