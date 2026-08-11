"use client";

import { FilterX } from "lucide-react";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { useListParams } from "@/lib/hooks/use-list-params";
import { cn } from "@/lib/utils";

interface FilterBarProps {
  children: React.ReactNode;
  filterKeys: string[];
  className?: string;
}

export function FilterBar({ children, filterKeys, className }: FilterBarProps) {
  const { searchParams, clearParams } = useListParams();
  const activeCount = filterKeys.filter((key) => searchParams.get(key)).length;

  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center", className)}>
      {children}
      {activeCount > 0 ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => clearParams(filterKeys)}
          className="gap-1.5 text-muted-foreground"
        >
          <FilterX className="size-4" />
          Clear {activeCount} filter{activeCount > 1 ? "s" : ""}
        </Button>
      ) : null}
    </div>
  );
}
