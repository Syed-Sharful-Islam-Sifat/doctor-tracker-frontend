"use client";

import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { FilterBar } from "@/components/shared/filter-bar";
import { FilterSelect } from "@/components/shared/filter-select";
import { SearchInput } from "@/components/shared/search-input";
import { useDoctorsMeta } from "@/features/doctors/hooks";
import { SPECIALIZATIONS } from "@/lib/constants";

const FILTER_KEYS = ["search", "specialization", "hospital", "dateFrom", "dateTo"];

export function DoctorsFilters() {
  const { data: meta } = useDoctorsMeta();

  const specializations = meta?.specializations?.length
    ? meta.specializations
    : [...SPECIALIZATIONS];

  return (
    <FilterBar filterKeys={FILTER_KEYS}>
      <SearchInput placeholder="Search doctors…" aria-label="Search doctors" />

      <FilterSelect
        paramKey="specialization"
        placeholder="Specialization"
        allLabel="All specializations"
        options={specializations.map((value) => ({ label: value, value }))}
      />

      <FilterSelect
        paramKey="hospital"
        placeholder="Hospital"
        allLabel="All hospitals"
        options={(meta?.hospitals ?? []).map((value) => ({ label: value, value }))}
        disabled={!meta?.hospitals?.length}
      />

      <DateRangeFilter />
    </FilterBar>
  );
}
