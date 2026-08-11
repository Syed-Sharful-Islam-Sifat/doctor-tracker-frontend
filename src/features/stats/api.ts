import { api } from "@/lib/api-client";
import type { StatsOverview } from "@/lib/types";

export const statsApi = {
  overview: () => api.get<StatsOverview>("/stats/overview"),
};
