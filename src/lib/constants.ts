export const SPECIALIZATIONS = [
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Dermatology",
  "Oncology",
  "Psychiatry",
  "General Medicine",
] as const;

export const CONDITIONS = [
  "Diabetes",
  "Hypertension",
  "Asthma",
  "Arthritis",
  "Heart Disease",
  "Migraine",
  "Thyroid Disorder",
  "Other",
] as const;

export const GENDERS = ["male", "female", "other"] as const;

export const USER_ROLES = ["admin", "superadmin"] as const;
export const USER_STATUSES = ["invited", "active"] as const;

export type Specialization = (typeof SPECIALIZATIONS)[number];
export type Condition = (typeof CONDITIONS)[number];
export type Gender = (typeof GENDERS)[number];
export type UserRole = (typeof USER_ROLES)[number];
export type UserStatus = (typeof USER_STATUSES)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
};

export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export const SEARCH_DEBOUNCE_MS = 350;

export const PATIENT_RULES = {
  nameMin: 2,
  nameMax: 100,
  ageMin: 0,
  ageMax: 150,
  notesMax: 2000,
} as const;

export const PHONE_REGEX = /^\+?[\d\s\-()]{7,20}$/;

export const PASSWORD_RULES = {
  min: 8,
  max: 72,
} as const;
