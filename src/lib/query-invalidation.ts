import type { QueryClient } from "@tanstack/react-query";

import { queryKeys } from "./query-keys";

export function invalidateDoctors(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.doctors.all() });
  queryClient.invalidateQueries({ queryKey: queryKeys.stats.overview() });
}

export function invalidatePatients(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.patients.all() });
  queryClient.invalidateQueries({ queryKey: queryKeys.doctors.all() });
  queryClient.invalidateQueries({ queryKey: queryKeys.stats.overview() });
}

export function invalidateUsers(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.users.all() });
}
