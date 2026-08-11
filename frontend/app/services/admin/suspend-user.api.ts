import { apiRequest } from "../api";

export interface SuspendUserResponse {
  message: string;
  userId: string;
  isActive: boolean;
  reason?: string | null;
}

export const suspendUserApi = {
  suspend(
    userId: string,
    reason?: string,
  ) {
    return apiRequest<SuspendUserResponse>(
      `/admin/users/${userId}/suspend`,
      {
        method: "PATCH",
        body: JSON.stringify({
          reason,
        }),
      },
    );
  },

  unsuspend(userId: string) {
    return apiRequest<SuspendUserResponse>(
      `/admin/users/${userId}/unsuspend`,
      {
        method: "PATCH",
      },
    );
  },
};