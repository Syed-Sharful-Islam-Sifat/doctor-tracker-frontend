"use client";

import { CalendarRange } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useListParams } from "@/lib/hooks/use-list-params";
import { formatDate } from "@/lib/utils";

export function DateRangeFilter({
  fromKey = "dateFrom",
  toKey = "dateTo",
  label = "Registered",
}: {
  fromKey?: string;
  toKey?: string;
  label?: string;
}) {
  const { get, setParams, clearParams } = useListParams();
  const from = get(fromKey);
  const to = get(toKey);
  const active = Boolean(from || to);

  const summary = active
    ? `${from ? formatDate(from) : "Any"} – ${to ? formatDate(to) : "Any"}`
    : label;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start gap-2 font-normal sm:w-auto"
          data-active={active}
        >
          <CalendarRange className="size-4 text-muted-foreground" />
          <span className={active ? "" : "text-muted-foreground"}>{summary}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor={fromKey}>From</Label>
          <Input
            id={fromKey}
            type="date"
            value={from ?? ""}
            max={to || undefined}
            onChange={(event) => setParams({ [fromKey]: event.target.value || undefined })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={toKey}>To</Label>
          <Input
            id={toKey}
            type="date"
            value={to ?? ""}
            min={from || undefined}
            onChange={(event) => setParams({ [toKey]: event.target.value || undefined })}
          />
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full"
          disabled={!active}
          onClick={() => clearParams([fromKey, toKey])}
        >
          Clear dates
        </Button>
      </PopoverContent>
    </Popover>
  );
}
