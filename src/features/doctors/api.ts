import { api } from "@/lib/api-client";
import type {
  Doctor,
  DoctorListParams,
  DoctorPatientsParams,
  DoctorsMeta,
  Patient,
} from "@/lib/types";

export interface DoctorPayload {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
}

export interface DoctorPatientsResponse {
  doctor: Doctor;
  patients: Patient[];
}

export const doctorsApi = {
  list: (params: DoctorListParams) =>
    api.getList<Doctor[]>("/doctors", { query: { ...params } }),

  detail: (id: string) => api.get<Doctor>(`/doctors/${id}`),

  meta: () => api.get<DoctorsMeta>("/doctors/meta"),

  create: (payload: DoctorPayload) => api.post<Doctor>("/doctors", payload),

  update: (id: string, payload: Partial<DoctorPayload>) =>
    api.patch<Doctor>(`/doctors/${id}`, payload),

  remove: (id: string) => api.delete(`/doctors/${id}`),

  patients: (id: string, params: DoctorPatientsParams) =>
    api.getList<DoctorPatientsResponse>(`/doctors/${id}/patients`, {
      query: { ...params },
    }),

  createPatient: (id: string, payload: Record<string, unknown>) =>
    api.post<Patient>(`/doctors/${id}/patients`, payload),
};
