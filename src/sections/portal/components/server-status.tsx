"use client";

import { Activity, Loader2, PlugZap, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { errorMessage, isApiError } from "@/lib/api-client";

function StatusShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-muted/40 p-4">
      <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Activity className="size-5" aria-hidden />
        </span>
        Doctor Tracker
      </div>
      <Card className="w-full max-w-md p-6 text-center shadow-lg">{children}</Card>
    </div>
  );
}

export function ServerWaking() {
  return (
    <StatusShell>
      <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
        <span className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Loader2 className="size-5 animate-spin" aria-hidden />
        </span>
        <div className="space-y-1">
          <p className="font-medium">Starting the server</p>
          <p className="text-sm text-muted-foreground">
            The API is hosted on a free tier that sleeps after a period of inactivity. The
            first request can take up to a minute while it starts back up.
          </p>
        </div>
      </div>
    </StatusShell>
  );
}

export function ServerUnreachable({
  error,
  onRetry,
  retrying = false,
}: {
  error: unknown;
  onRetry: () => void;
  retrying?: boolean;
}) {
  const timedOut = isApiError(error) && error.code === "TIMEOUT";

  return (
    <StatusShell>
      <div className="flex flex-col items-center gap-3" role="alert">
        <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <PlugZap className="size-5" aria-hidden />
        </span>
        <div className="space-y-1">
          <p className="font-medium">
            {timedOut ? "The server is taking too long" : "Cannot reach the server"}
          </p>
          <p className="text-sm text-muted-foreground">
            {errorMessage(error, "The API did not respond. Please try again.")}
          </p>
          {timedOut ? (
            <p className="text-sm text-muted-foreground">
              Free tier instances sleep when idle. Retrying usually works once it has woken
              up.
            </p>
          ) : null}
        </div>
        <Button onClick={onRetry} loading={retrying} className="mt-1">
          <RefreshCw />
          {retrying ? "Reconnecting" : "Try again"}
        </Button>
      </div>
    </StatusShell>
  );
}
