"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { authApi } from "../services/auth/auth.api";
import type { AuthUser } from "../types/auth";
import { userApi } from "../services/user/user.api";

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  updateProfile: (name: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await authApi.me();

        if (active) {
          setUser(response.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  async function login(email: string, password: string) {
    const response = await authApi.login(email, password);

    setUser(response);

    return response;
  }
  async function updateProfile(name: string) {
    const response =
        await userApi.updateProfile(name);

    setUser(response.user);

    return response.user;
}

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  }

  return (
   <AuthContext.Provider
    value={{
        user,
        loading,
        isAuthenticated:
            user !== null,
        login,
        updateProfile,
        logout,
    }}
>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
