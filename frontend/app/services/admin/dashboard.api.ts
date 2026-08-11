import { apiRequest } from "../api";

export interface AdminDashboardResponse {
  users: {
    total: number;
    active: number;
    suspended: number;
    admins: number;
  };
}

export const adminDashboardApi = {
  getDashboard() {
    return apiRequest<AdminDashboardResponse>(
      "/admin/dashboard",
      {
        method: "GET",
      },
    );
  },
};