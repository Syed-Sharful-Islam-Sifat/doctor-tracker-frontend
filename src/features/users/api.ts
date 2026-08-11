import { api } from "@/lib/api-client";
import type { InviteResult, PortalUser, UserListParams } from "@/lib/types";

export interface InvitePayload {
  name: string;
  email: string;
  role: string;
}

export const usersApi = {
  list: (params: UserListParams) =>
    api.getList<PortalUser[]>("/users", { query: { ...params } }),

  invite: (payload: InvitePayload) =>
    api.post<InviteResult>("/users/invite", payload),

  resendInvite: (id: string) => api.post<InviteResult>(`/users/${id}/resend-invite`),

  remove: (id: string) => api.delete(`/users/${id}`),
};
