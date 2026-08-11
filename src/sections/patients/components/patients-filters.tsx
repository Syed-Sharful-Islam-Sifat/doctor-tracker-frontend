"use client";

import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { FilterBar } from "@/components/shared/filter-bar";
import { FilterSelect } from "@/components/shared/filter-select";
import { SearchInput } from "@/components/shared/search-input";
import { CONDITIONS, GENDERS, GENDER_LABELS } from "@/lib/constants";
import { useListParams } from "@/lib/hooks/use-list-params";
import { DoctorCombobox } from "./doctor-combobox";

const FILTER_KEYS = [
  "search",
  "condition",
  "gender",
  "doctorId",
  "dateFrom",
  "dateTo",
];

export function PatientsFilters() {
  const { get, setParams } = useListParams();
  const doctorId = get("doctorId");

  return (
    <FilterBar filterKeys={FILTER_KEYS}>
      <SearchInput placeholder="Search patients…" aria-label="Search patients" />

      <FilterSelect
        paramKey="condition"
        placeholder="Condition"
        allLabel="All conditions"
        options={CONDITIONS.map((value) => ({ label: value, value }))}
      />

      <FilterSelect
        paramKey="gender"
        placeholder="Gender"
        allLabel="All genders"
        options={GENDERS.map((value) => ({ label: GENDER_LABELS[value], value }))}
        className="sm:w-36"
      />

      {}
      <div className="w-full sm:w-56">
        <DoctorCombobox
          value={doctorId}
          allowClear
          placeholder="All doctors"
          onChange={(value) => setParams({ doctorId: value })}
        />
      </div>

      <DateRangeFilter />
    </FilterBar>
  );
}
