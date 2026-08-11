"use client";

import { Check, ChevronsUpDown, Loader2, Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDoctorOptions } from "@/features/doctors/hooks";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { cn } from "@/lib/utils";

interface DoctorComboboxProps {
  value?: string;
  onChange: (doctorId: string | undefined) => void;
  placeholder?: string;
  selectedLabel?: string;
  allowClear?: boolean;
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
}

export function DoctorCombobox({
  value,
  onChange,
  placeholder = "Select doctor",
  selectedLabel,
  allowClear = false,
  id,
  className,
  "aria-invalid": ariaInvalid,
}: DoctorComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS);

  const { data, isPending, isFetching } = useDoctorOptions(debouncedSearch);
  const doctors = data?.data ?? [];

  const selected = doctors.find((doctor) => doctor._id === value);
  const label = selected?.name ?? selectedLabel ?? placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={ariaInvalid}
          className={cn("w-full justify-between font-normal", className)}
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>{label}</span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <div className="relative border-b border-border">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search doctors…"
            aria-label="Search doctors"
            className="border-0 pl-8 shadow-none focus-visible:ring-0"
          />
          {isFetching ? (
            <Loader2 className="absolute right-2.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          ) : null}
        </div>

        <div className="max-h-60 overflow-y-auto p-1" role="listbox">
          {allowClear ? (
            <OptionButton
              selected={!value}
              onSelect={() => {
                onChange(undefined);
                setOpen(false);
              }}
            >
              <span className="text-muted-foreground">All doctors</span>
            </OptionButton>
          ) : null}

          {isPending ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">Loading…</p>
          ) : doctors.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              No doctors found
            </p>
          ) : (
            doctors.map((doctor) => (
              <OptionButton
                key={doctor._id}
                selected={doctor._id === value}
                onSelect={() => {
                  onChange(doctor._id);
                  setOpen(false);
                }}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{doctor.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {doctor.specialization} · {doctor.hospital}
                  </span>
                </span>
              </OptionButton>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function OptionButton({
  selected,
  onSelect,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      onClick={onSelect}
      className="flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      {children}
      {selected ? <Check className="size-4 shrink-0" /> : null}
    </button>
  );
}
