import { z } from "zod";

import { CONDITIONS, GENDERS, PATIENT_RULES, PHONE_REGEX } from "@/lib/constants";

export const patientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(PATIENT_RULES.nameMin, `Name must be at least ${PATIENT_RULES.nameMin} characters`)
    .max(PATIENT_RULES.nameMax, `Name must be at most ${PATIENT_RULES.nameMax} characters`),
  age: z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined ? undefined : Number(value),
    z
      .number({
        required_error: "Age is required",
        invalid_type_error: "Age must be a number",
      })
      .int("Age must be a whole number")
      .min(PATIENT_RULES.ageMin, "Age cannot be negative")
      .max(PATIENT_RULES.ageMax, `Age must be ${PATIENT_RULES.ageMax} or below`),
  ),
  gender: z.enum(GENDERS, { errorMap: () => ({ message: "Select a gender" }) }),
  condition: z.enum(CONDITIONS, { errorMap: () => ({ message: "Select a condition" }) }),
  phone: z.string().trim().regex(PHONE_REGEX, "Enter a valid phone number"),
  email: z
    .union([z.literal(""), z.string().trim().email("Enter a valid email")])
    .optional(),
  notes: z
    .string()
    .trim()
    .max(PATIENT_RULES.notesMax, `Notes must be under ${PATIENT_RULES.notesMax} characters`)
    .optional(),
});

export type PatientFormValues = z.infer<typeof patientSchema>;

export const patientWithDoctorSchema = patientSchema.extend({
  doctorId: z.string().min(1, "Select a doctor"),
});

export type PatientWithDoctorFormValues = z.infer<typeof patientWithDoctorSchema>;

export const PATIENT_FIELDS = [
  "name",
  "age",
  "gender",
  "condition",
  "phone",
  "email",
  "notes",
  "doctorId",
] as const;

export function toPatientPayload<T extends PatientFormValues>(values: T) {
  return {
    ...values,
    email: values.email?.trim() ? values.email.trim() : undefined,
    notes: values.notes?.trim() ? values.notes.trim() : undefined,
  };
}
