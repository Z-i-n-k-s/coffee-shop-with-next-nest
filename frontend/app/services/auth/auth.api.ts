import { apiRequest } from "../api";
import type {
  AuthResponse,
  MeResponse,
} from "../../types/auth";

export const authApi = {
  login(
    email: string,
    password: string,
  ) {
    return apiRequest<AuthResponse>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
        }),
      },
    );
  },

  register(
    name: string,
    email: string,
    password: string,
  ) {
    return apiRequest<AuthResponse>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      },
    );
  },

  me() {
    return apiRequest<MeResponse>(
      "/auth/me",
      {
        method: "GET",
      },
    );
  },

  logout() {
    return apiRequest<{
      message: string;
    }>("/auth/logout", {
      method: "POST",
    });
  },
};