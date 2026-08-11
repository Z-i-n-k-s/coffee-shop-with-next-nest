import { apiRequest } from "../api";

export interface AdminUserDetails {
  _id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const viewUserApi = {
  getUser(userId: string) {
    return apiRequest<AdminUserDetails>(
      `/admin/users/${userId}`,
      {
        method: "GET",
      },
    );
  },
};