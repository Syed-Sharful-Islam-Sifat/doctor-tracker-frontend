import { z } from "zod";

import { PHONE_REGEX, SPECIALIZATIONS } from "@/lib/constants";

export const doctorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  specialization: z.enum(SPECIALIZATIONS, {
    errorMap: () => ({ message: "Select a specialization" }),
  }),
  hospital: z
    .string()
    .trim()
    .min(2, "Hospital is required")
    .max(120, "Hospital name is too long"),
  phone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, "Enter a valid phone number"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
});

export type DoctorFormValues = z.infer<typeof doctorSchema>;

export const DOCTOR_FIELDS = [
  "name",
  "specialization",
  "hospital",
  "phone",
  "email",
] as const;
