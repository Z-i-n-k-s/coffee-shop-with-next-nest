import type { UserRole } from "../types/auth";
import { ROUTES } from "./routes";

export const ROLE_PERMISSIONS: Record<
  UserRole,
  {
    dashboard: string;
  }
> = {
  USER: {
    dashboard: ROUTES.USER.DASHBOARD,
  },

  ADMIN: {
    dashboard: ROUTES.ADMIN.DASHBOARD,
  },
};