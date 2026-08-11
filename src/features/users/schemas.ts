import { z } from "zod";

import { USER_ROLES } from "@/lib/constants";

export const inviteSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  role: z.enum(USER_ROLES, { errorMap: () => ({ message: "Select a role" }) }),
});

export type InviteFormValues = z.infer<typeof inviteSchema>;

export const INVITE_FIELDS = ["name", "email", "role"] as const;
