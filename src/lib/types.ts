import type { Condition, Gender, Specialization, UserRole, UserStatus } from "./constants";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiFieldError[];
  };
}

export interface ApiResult<T> {
  data: T;
  meta?: PaginationMeta;
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Doctor {
  _id: string;
  name: string;
  specialization: Specialization;
  hospital: string;
  phone: string;
  email: string;
  patientCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface DoctorRef {
  _id: string;
  name: string;
  specialization: Specialization;
  hospital: string;
}

export interface Patient {
  _id: string;
  name: string;
  age: number;
  gender: Gender;
  condition: Condition;
  phone: string;
  email?: string;
  notes?: string;
  doctorId: DoctorRef | string;
  createdAt: string;
  updatedAt?: string;
}

export interface DoctorsMeta {
  specializations: string[];
  hospitals: string[];
}

export interface PortalUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  invitedBy?: string | { _id?: string; name: string; email?: string };
  createdAt: string;
}

export interface InviteResult {
  user: PortalUser;
  inviteLink: string;
  expiresAt: string;
  emailDelivered: boolean;
}

export interface StatsOverview {
  totals: {
    doctors: number;
    patients: number;
    newDoctorsThisWeek: number;
    newPatientsThisWeek: number;
    avgPatientsPerDoctor: number;
  };
  patientsPerDoctor: {
    _id: string;
    name: string;
    specialization: string;
    patientCount: number;
  }[];
  patientTrend: { date: string; count: number }[];
  conditionDistribution: { condition: string; count: number }[];
  specializationDistribution: { specialization: string; count: number }[];
  genderDistribution: { gender: string; count: number }[];
}

export type SortOrder = "asc" | "desc";

export interface DoctorListParams {
  page: number;
  limit: number;
  search?: string;
  specialization?: string;
  hospital?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: "createdAt" | "name" | "patientCount";
  order?: SortOrder;
}

export interface PatientListParams {
  page: number;
  limit: number;
  search?: string;
  condition?: string;
  gender?: string;
  doctorId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: "createdAt" | "name" | "age";
  order?: SortOrder;
}

export interface DoctorPatientsParams {
  page: number;
  limit: number;
  search?: string;
  condition?: string;
}

export interface UserListParams {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  role?: string;
}

export function resolveDoctorRef(patient: Patient): DoctorRef | null {
  return typeof patient.doctorId === "object" && patient.doctorId !== null
    ? patient.doctorId
    : null;
}

export function doctorIdOf(patient: Patient): string {
  return typeof patient.doctorId === "string" ? patient.doctorId : patient.doctorId._id;
}
