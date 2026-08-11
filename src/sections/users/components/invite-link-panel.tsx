"use client";

import { AlertTriangle, Check, Copy, MailCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { InviteResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export function InviteLinkPanel({ result }: { result: InviteResult }) {
  const [copied, setCopied] = useState(false);
  const undelivered = !result.emailDelivered;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.inviteLink);
      setCopied(true);
      toast.success("Invite link copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy — select the link and copy it manually.");
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "flex items-start gap-2 rounded-md border p-3 text-sm",
          undelivered
            ? "border-warning/40 bg-warning/10 text-warning-foreground"
            : "border-success/30 bg-success/10 text-foreground",
        )}
        role={undelivered ? "alert" : undefined}
      >
        {undelivered ? (
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
        ) : (
          <MailCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        )}
        <div>
          <p className="font-medium">
            {undelivered
              ? "Email could not be sent — share this link manually"
              : `Invitation emailed to ${result.user.email}`}
          </p>
          <p className="mt-0.5 text-muted-foreground">
            {undelivered
              ? "The account is created and waiting. Send them the link below to finish setup."
              : "You can also share the link directly if it does not arrive."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Input
          readOnly
          value={result.inviteLink}
          aria-label="Invitation link"
          onFocus={(event) => event.currentTarget.select()}
          className="font-mono text-xs"
        />
        <Button type="button" variant="outline" size="icon" onClick={copy} aria-label="Copy invite link">
          {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        This link expires on {new Date(result.expiresAt).toLocaleString()}.
      </p>
    </div>
  );
}
