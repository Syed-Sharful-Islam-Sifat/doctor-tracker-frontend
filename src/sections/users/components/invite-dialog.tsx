"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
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
import { useInviteUser } from "@/features/users/hooks";
import {
  INVITE_FIELDS,
  inviteSchema,
  type InviteFormValues,
} from "@/features/users/schemas";
import { errorMessage } from "@/lib/api-client";
import { applyApiFieldErrors } from "@/lib/form-errors";
import type { InviteResult } from "@/lib/types";
import { InviteLinkPanel } from "./invite-link-panel";

export function InviteDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [result, setResult] = useState<InviteResult | null>(null);

  const close = () => {
    onOpenChange(false);
    window.setTimeout(() => setResult(null), 200);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{result ? "Invitation created" : "Invite a team member"}</DialogTitle>
          <DialogDescription>
            {result
              ? "Share the link below so they can set a password and sign in."
              : "They will receive a link to set their own password."}
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <>
            <InviteLinkPanel result={result} />
            <DialogFooter>
              <Button onClick={close}>Done</Button>
            </DialogFooter>
          </>
        ) : open ? (
          <InviteForm onInvited={setResult} onCancel={close} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function InviteForm({
  onInvited,
  onCancel,
}: {
  onInvited: (result: InviteResult) => void;
  onCancel: () => void;
}) {
  const invite = useInviteUser();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors },
  } = useForm<InviteFormValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { name: "", email: "", role: "admin" },
  });

  const role = useWatch({ control, name: "role" });

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={handleSubmit((values) =>
        invite.mutate(values, {
          onSuccess: (result) => {
            toast.success(`${result.user.name} was invited`);
            onInvited(result);
          },
          onError: (error) => {
            const handled = applyApiFieldErrors(error, setError, INVITE_FIELDS);
            if (!handled) toast.error(errorMessage(error, "Could not send this invite."));
          },
        }),
      )}
    >
      <FormField label="Full name" htmlFor="invite-name" error={errors.name?.message} required>
        <Input
          id="invite-name"
          autoFocus
          placeholder="Sam Patel"
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
      </FormField>

      <FormField label="Email" htmlFor="invite-email" error={errors.email?.message} required>
        <Input
          id="invite-email"
          type="email"
          placeholder="sam@example.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
      </FormField>

      <FormField
        label="Role"
        htmlFor="invite-role"
        error={errors.role?.message}
        hint="Superadmins can manage the team as well as doctors and patients."
        required
      >
        <Select
          value={role}
          onValueChange={(value) =>
            setValue("role", value as InviteFormValues["role"], { shouldValidate: true })
          }
        >
          <SelectTrigger id="invite-role">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="superadmin">Superadmin</SelectItem>
          </SelectContent>
        </Select>
      </FormField>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={invite.isPending}>
          Cancel
        </Button>
        <Button type="submit" loading={invite.isPending}>
          Send invitation
        </Button>
      </DialogFooter>
    </form>
  );
}
