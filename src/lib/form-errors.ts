import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import { isApiError } from "./api-client";

export function applyApiFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: readonly string[],
): boolean {
  if (!isApiError(error) || !error.details?.length) return false;

  let matched = false;
  for (const detail of error.details) {
    if (!knownFields.includes(detail.field)) continue;
    setError(detail.field as Path<T>, { type: "server", message: detail.message });
    matched = true;
  }
  return matched;
}
