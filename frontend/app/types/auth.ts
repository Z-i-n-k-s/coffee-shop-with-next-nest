export type UserRole = "USER" | "ADMIN";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface MeResponse {
  user: AuthUser;
}