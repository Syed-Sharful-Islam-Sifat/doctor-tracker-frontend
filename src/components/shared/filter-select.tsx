"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useListParams } from "@/lib/hooks/use-list-params";
import { cn } from "@/lib/utils";

const ALL = "__all__";

export interface FilterOption {
  label: string;
  value: string;
}

interface FilterSelectProps {
  paramKey: string;
  placeholder: string;
  options: FilterOption[];
  allLabel?: string;
  className?: string;
  disabled?: boolean;
}

export function FilterSelect({
  paramKey,
  placeholder,
  options,
  allLabel,
  className,
  disabled,
}: FilterSelectProps) {
  const { get, setParams } = useListParams();
  const value = get(paramKey) ?? ALL;

  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(next) => setParams({ [paramKey]: next === ALL ? undefined : next })}
    >
      <SelectTrigger className={cn("w-full sm:w-44", className)} aria-label={placeholder}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel ?? placeholder}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
