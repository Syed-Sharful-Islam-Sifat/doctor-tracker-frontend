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
import { useCreateDoctor, useDoctorsMeta, useUpdateDoctor } from "@/features/doctors/hooks";
import {
  doctorSchema,
  DOCTOR_FIELDS,
  type DoctorFormValues,
} from "@/features/doctors/schemas";
import { errorMessage } from "@/lib/api-client";
import { SPECIALIZATIONS } from "@/lib/constants";
import { applyApiFieldErrors } from "@/lib/form-errors";
import type { Doctor } from "@/lib/types";

interface DoctorFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor?: Doctor | null;
}

export function DoctorFormDialog({ open, onOpenChange, doctor }: DoctorFormDialogProps) {
  const editing = Boolean(doctor);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit doctor" : "Add doctor"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Update this doctor's contact and practice details."
              : "Create a new doctor record. All fields are required."}
          </DialogDescription>
        </DialogHeader>

        {open ? <DoctorForm doctor={doctor} onDone={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function DoctorForm({ doctor, onDone }: { doctor?: Doctor | null; onDone: () => void }) {
  const createDoctor = useCreateDoctor();
  const updateDoctor = useUpdateDoctor(doctor?._id ?? "");
  const { data: meta } = useDoctorsMeta();

  const mutation = doctor ? updateDoctor : createDoctor;

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: doctor?.name ?? "",
      specialization: doctor?.specialization ?? undefined,
      hospital: doctor?.hospital ?? "",
      phone: doctor?.phone ?? "",
      email: doctor?.email ?? "",
    },
  });

  const specialization = useWatch({ control, name: "specialization" });

  const onSubmit = (values: DoctorFormValues) => {
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success(doctor ? "Doctor updated" : "Doctor added");
        onDone();
      },
      onError: (error) => {
        const handled = applyApiFieldErrors(error, setError, DOCTOR_FIELDS);
        if (!handled) toast.error(errorMessage(error, "Could not save this doctor."));
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="Full name" htmlFor="name" error={errors.name?.message} required>
        <Input
          id="name"
          autoFocus
          placeholder="Dr. Anita Rao"
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
      </FormField>

      <FormField
        label="Specialization"
        htmlFor="specialization"
        error={errors.specialization?.message}
        required
      >
        <Select
          value={specialization ?? ""}
          onValueChange={(value) =>
            setValue("specialization", value as DoctorFormValues["specialization"], {
              shouldValidate: true,
            })
          }
        >
          <SelectTrigger id="specialization" aria-invalid={Boolean(errors.specialization)}>
            <SelectValue placeholder="Select a specialization" />
          </SelectTrigger>
          <SelectContent>
            {SPECIALIZATIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField
        label="Hospital"
        htmlFor="hospital"
        error={errors.hospital?.message}
        hint="Existing hospitals are suggested as you type."
        required
      >
        <Input
          id="hospital"
          list="hospital-suggestions"
          placeholder="City General Hospital"
          aria-invalid={Boolean(errors.hospital)}
          {...register("hospital")}
        />
        {}
        <datalist id="hospital-suggestions">
          {meta?.hospitals?.map((hospital) => <option key={hospital} value={hospital} />)}
        </datalist>
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Phone" htmlFor="phone" error={errors.phone?.message} required>
          <Input
            id="phone"
            type="tel"
            placeholder="+1 555 0100"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email?.message} required>
          <Input
            id="email"
            type="email"
            placeholder="anita@hospital.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={mutation.isPending}>
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          {doctor ? "Save changes" : "Add doctor"}
        </Button>
      </DialogFooter>
    </form>
  );
}
