"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useListParams } from "@/lib/hooks/use-list-params";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  paramKey?: string;
  placeholder?: string;
  className?: string;
  "aria-label"?: string;
}

export function SearchInput({
  paramKey = "search",
  placeholder = "Search…",
  className,
  "aria-label": ariaLabel,
}: SearchInputProps) {
  const { get, setParams } = useListParams();
  const urlValue = get(paramKey) ?? "";

  const [value, setValue] = useState(urlValue);
  const debounced = useDebounce(value, SEARCH_DEBOUNCE_MS);
  const lastSynced = useRef(urlValue);

  useEffect(() => {
    if (debounced === lastSynced.current) return;
    lastSynced.current = debounced;
    setParams({ [paramKey]: debounced || undefined });
  }, [debounced, paramKey, setParams]);

  useEffect(() => {
    if (urlValue !== lastSynced.current) {
      lastSynced.current = urlValue;
      setValue(urlValue);
    }
  }, [urlValue]);

  return (
    <div className={cn("relative w-full sm:w-64", className)}>
      <Search
        className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        className="pl-8 pr-8 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value ? (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
