import { z } from "zod";

import { PASSWORD_RULES } from "@/lib/constants";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const passwordSchema = z
  .string()
  .min(PASSWORD_RULES.min, `At least ${PASSWORD_RULES.min} characters`)
  .max(PASSWORD_RULES.max, `At most ${PASSWORD_RULES.max} characters`)
  .regex(/[A-Za-z]/, "Must include a letter")
  .regex(/\d/, "Must include a number");

export const acceptInviteSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type AcceptInviteValues = z.infer<typeof acceptInviteSchema>;

export const PASSWORD_REQUIREMENTS = [
  { label: `${PASSWORD_RULES.min}+ characters`, test: (v: string) => v.length >= PASSWORD_RULES.min },
  { label: "One letter", test: (v: string) => /[A-Za-z]/.test(v) },
  { label: "One number", test: (v: string) => /\d/.test(v) },
] as const;
