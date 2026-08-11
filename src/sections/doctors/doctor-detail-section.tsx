"use client";

import { ArrowLeft, Plus, SearchX, UserRound } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { FilterSelect } from "@/components/shared/filter-select";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDoctorPatients, useDoctorPatientsParams } from "@/features/doctors/hooks";
import { useDeletePatient } from "@/features/patients/hooks";
import { errorMessage } from "@/lib/api-client";
import { CONDITIONS, GENDER_LABELS } from "@/lib/constants";
import { useListParams } from "@/lib/hooks/use-list-params";
import type { Patient } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { PatientFormDialog } from "@/sections/patients/components/patient-form-dialog";
import { PatientRowActions } from "@/sections/patients/components/patient-row-actions";
import {
  DoctorProfileCard,
  DoctorProfileCardSkeleton,
} from "./components/doctor-profile-card";

const FILTER_KEYS = ["search", "condition"];

export function DoctorDetailSection({ doctorId }: { doctorId: string }) {
  const params = useDoctorPatientsParams();
  const { setParams, hasFilters } = useListParams();

  const { data, isPending, isError, error, refetch, isFetching } = useDoctorPatients(
    doctorId,
    params,
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Patient | null>(null);

  const deletePatient = useDeletePatient();

  const doctor = data?.data?.doctor;
  const patients = data?.data?.patients;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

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
        id: "age",
        header: "Age",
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

  if (isError) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => refetch()} />
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <Link href="/doctors">
            <ArrowLeft />
            Back to doctors
          </Link>
        </Button>

        {isPending || !doctor ? (
          <DoctorProfileCardSkeleton />
        ) : (
          <DoctorProfileCard doctor={doctor} />
        )}
      </div>

      <PageHeader
        title="Patients"
        description={
          doctor
            ? `Everyone currently under ${doctor.name}'s care.`
            : "Patients assigned to this doctor."
        }
        action={
          <Button onClick={openCreate} disabled={!doctor}>
            <Plus />
            Add patient
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="border-b border-border p-4">
          <FilterBar filterKeys={FILTER_KEYS}>
            <SearchInput placeholder="Search patients…" aria-label="Search patients" />
            <FilterSelect
              paramKey="condition"
              placeholder="Condition"
              allLabel="All conditions"
              options={CONDITIONS.map((value) => ({ label: value, value }))}
            />
          </FilterBar>
        </div>

        <DataTable
          columns={columns}
          rows={patients}
          getRowId={(patient) => patient._id}
          isLoading={isPending}
          isFetching={isFetching}
          isError={false}
          hasFilters={hasFilters}
          emptyState={
            <EmptyState
              icon={<UserRound />}
              title="No patients yet"
              description="This doctor has no patients on record. Add the first one to get started."
              action={
                <Button onClick={openCreate}>
                  <Plus />
                  Add patient
                </Button>
              }
            />
          }
          noResultsState={
            <EmptyState
              icon={<SearchX />}
              title="No matching patients"
              description="No patients here match the current filters."
              action={
                <Button
                  variant="outline"
                  onClick={() => setParams({ search: undefined, condition: undefined })}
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

      <PatientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        patient={editing}
        doctorId={doctorId}
      />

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
