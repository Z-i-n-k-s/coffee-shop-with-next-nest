import { apiRequest } from "../api";

export type UserRole = "USER" | "ADMIN";

export interface ChangeRoleResponse {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const changeRoleApi = {
  changeRole(
    userId: string,
    role: UserRole,
  ) {
    return apiRequest<ChangeRoleResponse>(
      `/admin/users/${userId}/role`,
      {
        method: "PATCH",
        body: JSON.stringify({
          role,
        }),
      },
    );
  },
};