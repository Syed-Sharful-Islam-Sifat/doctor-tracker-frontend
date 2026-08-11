"use client";

import { SearchX, UserRound } from "lucide-react";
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
import { useDeletePatient, usePatientListParams, usePatients } from "@/features/patients/hooks";
import { errorMessage } from "@/lib/api-client";
import { GENDER_LABELS } from "@/lib/constants";
import { useListParams } from "@/lib/hooks/use-list-params";
import { useSortHandler } from "@/lib/hooks/use-sort-handler";
import { resolveDoctorRef, type Patient } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { PatientFormDialog } from "./components/patient-form-dialog";
import { PatientRowActions } from "./components/patient-row-actions";
import { PatientsFilters } from "./components/patients-filters";

const FILTER_RESET = {
  search: undefined,
  condition: undefined,
  gender: undefined,
  doctorId: undefined,
  dateFrom: undefined,
  dateTo: undefined,
};

export function PatientsSection() {
  const params = usePatientListParams();
  const { setParams, hasFilters } = useListParams();
  const { sortBy, order, onSortChange } = useSortHandler();

  const { data, isPending, isError, error, refetch, isFetching } = usePatients(params);

  const [editing, setEditing] = useState<Patient | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Patient | null>(null);

  const deletePatient = useDeletePatient();

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const name = pendingDelete.name;
    deletePatient.mutate(pendingDelete._id, {
      onSuccess: () => toast.success(`${name} was removed`),
      onError: (mutationError) =>
        toast.error(errorMessage(mutationError, "Could not delete this patient.")),
      onSettled: () => setPendingDelete(null),
    });
  };

  const columns = useMemo<DataTableColumn<Patient>[]>(
    () => [
      {
        id: "name",
        header: "Patient",
        sortKey: "name",
        cell: (patient) => (
          <div className="min-w-[160px]">
            <p className="font-medium">{patient.name}</p>
            {patient.email ? (
              <p className="truncate text-xs text-muted-foreground">{patient.email}</p>
            ) : null}
          </div>
        ),
      },
      {
        id: "doctor",
        header: "Doctor",
        cell: (patient) => {
          const doctor = resolveDoctorRef(patient);
          if (!doctor) return <span className="text-muted-foreground">Unassigned</span>;
          return (
            <div className="min-w-[150px]">
              <Link
                href={`/doctors/${doctor._id}`}
                className="font-medium hover:text-primary hover:underline"
              >
                {doctor.name}
              </Link>
              <p className="truncate text-xs text-muted-foreground">
                {doctor.specialization}
              </p>
            </div>
          );
        },
      },
      {
        id: "age",
        header: "Age",
        sortKey: "age",
        cell: (patient) => <span className="tabular-nums">{patient.age}</span>,
      },
      {
        id: "gender",
        header: "Gender",
        cell: (patient) => (
          <span className="text-muted-foreground">
            {GENDER_LABELS[patient.gender] ?? patient.gender}
          </span>
        ),
      },
      {
        id: "condition",
        header: "Condition",
        cell: (patient) => <Badge variant="secondary">{patient.condition}</Badge>,
      },
      {
        id: "phone",
        header: "Phone",
        cell: (patient) => (
          <span className="whitespace-nowrap tabular-nums text-muted-foreground">
            {patient.phone}
          </span>
        ),
      },
      {
        id: "createdAt",
        header: "Registered",
        sortKey: "createdAt",
        cell: (patient) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {formatDate(patient.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headerClassName: "w-12",
        cell: (patient) => (
          <PatientRowActions
            patient={patient}
            onEdit={(target) => {
              setEditing(target);
              setFormOpen(true);
            }}
            onDelete={setPendingDelete}
          />
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageHeader
        title="Patients"
        description="Every patient across the practice, with the doctor they are assigned to."
      />

      <Card className="overflow-hidden">
        <div className="border-b border-border p-4">
          <PatientsFilters />
        </div>

        <DataTable
          columns={columns}
          rows={data?.data}
          getRowId={(patient) => patient._id}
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
              icon={<UserRound />}
              title="No patients yet"
              description="Patients are added from a doctor's profile, so their assignment is never ambiguous."
              action={
                <Button asChild variant="outline">
                  <Link href="/doctors">Go to doctors</Link>
                </Button>
              }
            />
          }
          noResultsState={
            <EmptyState
              icon={<SearchX />}
              title="No matching patients"
              description="No patients match the current filters. Try clearing a few."
              action={
                <Button variant="outline" onClick={() => setParams(FILTER_RESET)}>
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

      <PatientFormDialog open={formOpen} onOpenChange={setFormOpen} patient={editing} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Remove ${pendingDelete?.name ?? "patient"}?`}
        description="This permanently deletes the patient record. This cannot be undone."
        confirmLabel="Delete patient"
        loading={deletePatient.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
