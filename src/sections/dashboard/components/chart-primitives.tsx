"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const SERIES_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
] as const;

export const SEQUENTIAL_COLOR = "var(--chart-sequential)";

export interface TooltipPayloadItem {
  name?: string | number;
  value?: string | number;
  color?: string;
  payload?: Record<string, unknown>;
}

export interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  render?: (item: TooltipPayloadItem) => ReactNode;
  title?: (item: TooltipPayloadItem, label?: string | number) => ReactNode;
}

export function ChartTooltip({
  active,
  payload,
  label,
  render,
  title,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const [item] = payload;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-popover-foreground">
        {title ? title(item, label) : label}
      </p>
      <div className="mt-1 space-y-0.5">
        {render
          ? render(item)
          : payload.map((entry, index) => (
              <p key={index} className="flex items-center gap-1.5 text-muted-foreground">
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-[2px]"
                  style={{ background: entry.color }}
                />
                <span className="text-popover-foreground">{entry.value}</span>
              </p>
            ))}
      </div>
    </div>
  );
}

interface LegendItem {
  name: string;
  value: number;
  color: string;
}

export function ChartLegend({
  items,
  className,
}: {
  items: LegendItem[];
  className?: string;
}) {
  return (
    <ul className={cn("grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2", className)}>
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-2 text-xs">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-[3px]"
            style={{ background: item.color }}
          />
          <span className="min-w-0 flex-1 truncate text-muted-foreground">{item.name}</span>
          <span className="shrink-0 font-medium tabular-nums">{item.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center rounded-lg border border-dashed border-border">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export const AXIS_TICK = {
  fill: "var(--chart-axis)",
  fontSize: 12,
} as const;
