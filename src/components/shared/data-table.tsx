"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import * as React from "react";

import { ErrorState } from "@/components/shared/error-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { SortOrder } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  id: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  sortKey?: string;
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[] | undefined;
  getRowId: (row: T) => string;
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyState: React.ReactNode;
  noResultsState: React.ReactNode;
  hasFilters: boolean;
  sortBy?: string;
  order?: SortOrder;
  onSortChange?: (sortKey: string) => void;
  skeletonRows?: number;
  isFetching?: boolean;
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  isLoading,
  isError,
  error,
  onRetry,
  emptyState,
  noResultsState,
  hasFilters,
  sortBy,
  order,
  onSortChange,
  skeletonRows = 8,
  isFetching = false,
}: DataTableProps<T>) {
  if (isError) {
    return <ErrorState error={error} onRetry={onRetry} />;
  }

  if (!isLoading && rows && rows.length === 0) {
    return <>{hasFilters ? noResultsState : emptyState}</>;
  }

  return (
    <div
      className={cn(
        "transition-opacity duration-150",
        isFetching && !isLoading && "opacity-60",
      )}
    >
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead key={column.id} className={column.headerClassName}>
                {column.sortKey && onSortChange ? (
                  <SortButton
                    label={column.header}
                    sortKey={column.sortKey}
                    active={sortBy === column.sortKey}
                    order={order}
                    onSortChange={onSortChange}
                  />
                ) : (
                  column.header
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`} className="hover:bg-transparent">
                  {columns.map((column) => (
                    <TableCell key={column.id} className={column.className}>
                      <Skeleton className="h-4 w-full max-w-[140px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : rows?.map((row) => (
                <TableRow key={getRowId(row)}>
                  {columns.map((column) => (
                    <TableCell key={column.id} className={column.className}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </div>
  );
}

function SortButton({
  label,
  sortKey,
  active,
  order,
  onSortChange,
}: {
  label: React.ReactNode;
  sortKey: string;
  active: boolean;
  order?: SortOrder;
  onSortChange: (sortKey: string) => void;
}) {
  const Icon = !active ? ChevronsUpDown : order === "asc" ? ArrowUp : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => onSortChange(sortKey)}
      className={cn(
        "-ml-1 inline-flex items-center gap-1 rounded px-1 py-0.5 uppercase transition-colors hover:text-foreground",
        active && "text-foreground",
      )}
      aria-label={`Sort by ${typeof label === "string" ? label : sortKey}`}
    >
      {label}
      <Icon className="size-3" aria-hidden />
    </button>
  );
}
