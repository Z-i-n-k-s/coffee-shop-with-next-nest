import { apiRequest } from "../api";

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const listUsersApi = {
  getUsers() {
    return apiRequest<AdminUser[]>(
      "/admin/users",
      {
        method: "GET",
      },
    );
  },
};