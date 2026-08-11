import { api } from "@/lib/api-client";
import type { CurrentUser } from "@/lib/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AcceptInvitePayload {
  token: string;
  password: string;
}

export const authApi = {
  me: () =>
    api
      .get<{ user: CurrentUser }>("/auth/me", { skipAuthRedirect: true })
      .then((data) => data.user),

  login: (payload: LoginPayload) =>
    api.post<{ user: CurrentUser }>("/auth/login", payload).then((data) => data.user),

  acceptInvite: (payload: AcceptInvitePayload) =>
    api
      .post<{ user: CurrentUser }>("/auth/accept-invite", payload)
      .then((data) => data.user),

  logout: () => api.post<void>("/auth/logout"),
};
