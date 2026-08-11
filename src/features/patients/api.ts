import { api } from "@/lib/api-client";
import type { Patient, PatientListParams } from "@/lib/types";

export interface PatientPayload {
  name: string;
  age: number;
  gender: string;
  condition: string;
  phone: string;
  email?: string;
  notes?: string;
  doctorId?: string;
}

export const patientsApi = {
  list: (params: PatientListParams) =>
    api.getList<Patient[]>("/patients", { query: { ...params } }),

  update: (id: string, payload: Partial<PatientPayload>) =>
    api.patch<Patient>(`/patients/${id}`, payload),

  remove: (id: string) => api.delete(`/patients/${id}`),
};
