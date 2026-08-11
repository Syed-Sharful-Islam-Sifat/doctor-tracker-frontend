"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateDoctorPatient } from "@/features/doctors/hooks";
import { useUpdatePatient } from "@/features/patients/hooks";
import {
  PATIENT_FIELDS,
  patientSchema,
  patientWithDoctorSchema,
  toPatientPayload,
  type PatientWithDoctorFormValues,
} from "@/features/patients/schemas";
import { errorMessage } from "@/lib/api-client";
import { CONDITIONS, GENDER_LABELS, GENDERS } from "@/lib/constants";
import { applyApiFieldErrors } from "@/lib/form-errors";
import { resolveDoctorRef, type Patient } from "@/lib/types";
import { DoctorCombobox } from "./doctor-combobox";

interface PatientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: Patient | null;
  doctorId?: string;
}

export function PatientFormDialog({
  open,
  onOpenChange,
  patient,
  doctorId,
}: PatientFormDialogProps) {
  const editing = Boolean(patient);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit patient" : "Add patient"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Update this patient's details, or move them to a different doctor."
              : "Register a new patient under this doctor."}
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <PatientForm
            patient={patient}
            doctorId={doctorId}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function PatientForm({
  patient,
  doctorId,
  onDone,
}: {
  patient?: Patient | null;
  doctorId?: string;
  onDone: () => void;
}) {
  const editing = Boolean(patient);
  const showDoctorPicker = editing;

  const createPatient = useCreateDoctorPatient(doctorId ?? "");
  const updatePatient = useUpdatePatient(patient?._id ?? "");
  const mutation = editing ? updatePatient : createPatient;

  const currentDoctor = patient ? resolveDoctorRef(patient) : null;

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors },
  } = useForm<PatientWithDoctorFormValues>({
    resolver: zodResolver(showDoctorPicker ? patientWithDoctorSchema : patientSchema),
    defaultValues: {
      name: patient?.name ?? "",
      age: patient?.age ?? undefined,
      gender: patient?.gender ?? undefined,
      condition: patient?.condition ?? undefined,
      phone: patient?.phone ?? "",
      email: patient?.email ?? "",
      notes: patient?.notes ?? "",
      doctorId: currentDoctor?._id ?? doctorId ?? "",
    },
  });

  const gender = useWatch({ control, name: "gender" });
  const condition = useWatch({ control, name: "condition" });
  const selectedDoctorId = useWatch({ control, name: "doctorId" });

  const onSubmit = (values: PatientWithDoctorFormValues) => {
    const payload = toPatientPayload(values);
    if (!showDoctorPicker) delete (payload as { doctorId?: string }).doctorId;

    mutation.mutate(payload, {
      onSuccess: () => {
        toast.success(editing ? "Patient updated" : "Patient added");
        onDone();
      },
      onError: (error) => {
        const handled = applyApiFieldErrors(error, setError, PATIENT_FIELDS);
        if (!handled) toast.error(errorMessage(error, "Could not save this patient."));
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="Full name" htmlFor="patient-name" error={errors.name?.message} required>
        <Input
          id="patient-name"
          autoFocus
          placeholder="Jordan Ellis"
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Age" htmlFor="patient-age" error={errors.age?.message} required>
          <Input
            id="patient-age"
            type="number"
            min={0}
            max={150}
            step={1}
            inputMode="numeric"
            aria-invalid={Boolean(errors.age)}
            {...register("age")}
          />
        </FormField>

        <FormField label="Gender" htmlFor="patient-gender" error={errors.gender?.message} required>
          <Select
            value={gender ?? ""}
            onValueChange={(value) =>
              setValue("gender", value as PatientWithDoctorFormValues["gender"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger id="patient-gender" aria-invalid={Boolean(errors.gender)}>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              {GENDERS.map((value) => (
                <SelectItem key={value} value={value}>
                  {GENDER_LABELS[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <FormField
        label="Condition"
        htmlFor="patient-condition"
        error={errors.condition?.message}
        required
      >
        <Select
          value={condition ?? ""}
          onValueChange={(value) =>
            setValue("condition", value as PatientWithDoctorFormValues["condition"], {
              shouldValidate: true,
            })
          }
        >
          <SelectTrigger id="patient-condition" aria-invalid={Boolean(errors.condition)}>
            <SelectValue placeholder="Select condition" />
          </SelectTrigger>
          <SelectContent>
            {CONDITIONS.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      {showDoctorPicker ? (
        <FormField
          label="Assigned doctor"
          htmlFor="patient-doctor"
          error={errors.doctorId?.message}
          hint="Changing this reassigns the patient to another doctor."
          required
        >
          <DoctorCombobox
            id="patient-doctor"
            value={selectedDoctorId}
            selectedLabel={currentDoctor?.name}
            aria-invalid={Boolean(errors.doctorId)}
            onChange={(value) =>
              setValue("doctorId", value ?? "", { shouldValidate: true })
            }
          />
        </FormField>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Phone" htmlFor="patient-phone" error={errors.phone?.message} required>
          <Input
            id="patient-phone"
            type="tel"
            placeholder="+1 555 0100"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
        </FormField>

        <FormField label="Email" htmlFor="patient-email" error={errors.email?.message}>
          <Input
            id="patient-email"
            type="email"
            placeholder="Optional"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>
      </div>

      <FormField label="Notes" htmlFor="patient-notes" error={errors.notes?.message}>
        <Textarea
          id="patient-notes"
          rows={3}
          placeholder="Optional clinical notes"
          aria-invalid={Boolean(errors.notes)}
          {...register("notes")}
        />
      </FormField>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={mutation.isPending}>
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          {editing ? "Save changes" : "Add patient"}
        </Button>
      </DialogFooter>
    </form>
  );
}
