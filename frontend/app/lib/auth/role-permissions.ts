import type { UserRole } from "../../types/auth";
import { ROLE_PERMISSIONS } from "../../constants/permissions";

export function getDashboardRoute(
  role: UserRole,
) {
  return ROLE_PERMISSIONS[role].dashboard;
}