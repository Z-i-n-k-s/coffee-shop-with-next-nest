import { apiRequest } from "../api";
import type { AuthUser } from "../../types/auth";

export const userApi = {
  updateProfile(name: string) {
    return apiRequest<{ user: AuthUser }>(
      "/users/profile",
      {
        method: "PATCH",
        body: JSON.stringify({
          name,
        }),
      },
    );
  },
};