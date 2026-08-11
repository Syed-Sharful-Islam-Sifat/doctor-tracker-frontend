import type {
  DoctorListParams,
  DoctorPatientsParams,
  PatientListParams,
  UserListParams,
} from "./types";

export const queryKeys = {
  auth: {
    me: () => ["auth", "me"] as const,
  },
  doctors: {
    all: () => ["doctors"] as const,
    list: (params: DoctorListParams) => ["doctors", "list", params] as const,
    detail: (id: string) => ["doctors", "detail", id] as const,
    patients: (id: string, params: DoctorPatientsParams) =>
      ["doctors", "detail", id, "patients", params] as const,
    meta: () => ["doctors", "meta"] as const,
    options: (search: string) => ["doctors", "options", search] as const,
  },
  patients: {
    all: () => ["patients"] as const,
    list: (params: PatientListParams) => ["patients", "list", params] as const,
    detail: (id: string) => ["patients", "detail", id] as const,
  },
  users: {
    all: () => ["users"] as const,
    list: (params: UserListParams) => ["users", "list", params] as const,
  },
  stats: {
    overview: () => ["stats", "overview"] as const,
  },
} as const;
