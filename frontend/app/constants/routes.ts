export const ROUTES = {
PUBLIC: {
  HOME:"/",
  LOGIN: "/login",
  UNAUTHORIZED: "/unauthorized",
  FORGOT_PASSWORD: "/forgot-password",
  REGISTER: "/register",
    },

  USER: {
    DASHBOARD: "/dashboard",
    PROFILE: "/profile",
  },

  ADMIN: {
    DASHBOARD: "/admin_dashboard",
  },
} as const;