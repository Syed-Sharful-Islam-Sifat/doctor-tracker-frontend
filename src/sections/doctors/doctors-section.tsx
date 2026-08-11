"use client";

import { Plus, SearchX, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDeleteDoctor, useDoctorListParams, useDoctors } from "@/features/doctors/hooks";
import { errorMessage } from "@/lib/api-client";
import { useListParams } from "@/lib/hooks/use-list-params";
import { useSortHandler } from "@/lib/hooks/use-sort-handler";
import type { Doctor } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { DoctorFormDialog } from "./components/doctor-form-dialog";
import { DoctorRowActions } from "./components/doctor-row-actions";
import { DoctorsFilters } from "./components/doctors-filters";

export function DoctorsSection() {
  const params = useDoctorListParams();
  const { setParams, hasFilters } = useListParams();
  const { sortBy, order, onSortChange } = useSortHandler();

  const { data, isPending, isError, error, refetch, isFetching } = useDoctors(params);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Doctor | null>(null);

  const deleteDoctor = useDeleteDoctor();

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (doctor: Doctor) => {
    setEditing(doctor);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteDoctor.mutate(pendingDelete._id, {
      onSuccess: () => {
        toast.success(`${pendingDelete.name} was deleted`);
        setPendingDelete(null);
      },
      onError: (mutationError) => {
        toast.error(errorMessage(mutationError, "Could not delete this doctor."));
        setPendingDelete(null);
      },
    });
  };

  const columns = useMemo<DataTableColumn<Doctor>[]>(
    () => [
      {
        id: "name",
        header: "Doctor",
        sortKey: "name",
        cell: (doctor) => (
          <div className="min-w-[180px]">
            <Link
              href={`/doctors/${doctor._id}`}
              className="font-medium hover:text-primary hover:underline"
            >
              {doctor.name}
            </Link>
            <p className="truncate text-xs text-muted-foreground">{doctor.email}</p>
          </div>
        ),
      },
      {
        id: "specialization",
        header: "Specialization",
        cell: (doctor) => <Badge variant="accent">{doctor.specialization}</Badge>,
      },
      {
        id: "hospital",
        header: "Hospital",
        cell: (doctor) => <span className="whitespace-nowrap">{doctor.hospital}</span>,
      },
      {
        id: "phone",
        header: "Phone",
        cell: (doctor) => (
          <span className="whitespace-nowrap tabular-nums text-muted-foreground">
            {doctor.phone}
          </span>
        ),
      },
      {
        id: "patientCount",
        header: "Patients",
        sortKey: "patientCount",
        cell: (doctor) => (
          <Badge asChild variant="secondary">
            <Link href={`/doctors/${doctor._id}`}>{doctor.patientCount}</Link>
          </Badge>
        ),
      },
      {
        id: "createdAt",
        header: "Registered",
        sortKey: "createdAt",
        cell: (doctor) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {formatDate(doctor.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headerClassName: "w-12",
        cell: (doctor) => (
          <DoctorRowActions doctor={doctor} onEdit={openEdit} onDelete={setPendingDelete} />
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Manage practitioners, their specializations and their patient load."
        action={
          <Button onClick={openCreate}>
            <Plus />
            Add doctor
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="border-b border-border p-4">
          <DoctorsFilters />
        </div>

        <DataTable
          columns={columns}
          rows={data?.data}
          getRowId={(doctor) => doctor._id}
          isLoading={isPending}
          isFetching={isFetching}
          isError={isError}
          error={error}
          onRetry={() => refetch()}
          hasFilters={hasFilters}
          sortBy={sortBy}
          order={order}
          onSortChange={onSortChange}
          emptyState={
            <EmptyState
              icon={<Stethoscope />}
              title="No doctors yet"
              description="Add your first doctor to start tracking patients and practice analytics."
              action={
                <Button onClick={openCreate}>
                  <Plus />
                  Add your first doctor
                </Button>
              }
            />
          }
          noResultsState={
            <EmptyState
              icon={<SearchX />}
              title="No matching doctors"
              description="No doctors match the current filters. Try widening your search."
              action={
                <Button
                  variant="outline"
                  onClick={() =>
                    setParams({
                      search: undefined,
                      specialization: undefined,
                      hospital: undefined,
                      dateFrom: undefined,
                      dateTo: undefined,
                    })
                  }
                >
                  Clear filters
                </Button>
              }
            />
          }
        />

        <Pagination
          meta={data?.meta}
          isLoading={isPending}
          onPageChange={(page) => setParams({ page })}
        />
      </Card>

      <DoctorFormDialog open={formOpen} onOpenChange={setFormOpen} doctor={editing} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Delete ${pendingDelete?.name ?? "doctor"}?`}
        description={
          <>
            This permanently removes the doctor record. Doctors who still have patients
            assigned cannot be deleted — reassign or remove their patients first.
          </>
        }
        confirmLabel="Delete doctor"
        loading={deleteDoctor.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
