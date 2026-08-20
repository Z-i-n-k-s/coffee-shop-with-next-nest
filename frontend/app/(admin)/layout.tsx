"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "../hooks/use-auth";
import { authApi } from "../services/auth/auth.api";
import { ROUTES } from "../constants/routes";
import { getDashboardRoute } from "../lib/auth/role-permissions";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();

  const { user, loading } = useAuth();

  const [checkingHistory, setCheckingHistory] = useState(false);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    if (user.role !== "ADMIN") {
      router.replace(ROUTES.UNAUTHORIZED);
    }
  }, [user, loading, router]);

  useEffect(() => {
    async function validateAuth() {
      setCheckingHistory(true);

      try {
        const response = await authApi.me();

        if (response.user.role === "ADMIN") {
          return;
        }

        if (response.user.role === "USER") {
          router.replace(getDashboardRoute(response.user.role));
          return;
        }

        router.replace(ROUTES.UNAUTHORIZED);
      } catch {
        router.replace(ROUTES.LOGIN);
      } finally {
        setCheckingHistory(false);
      }
    }

    function handlePageShow() {
      validateAuth();
    }

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [router]);

  if (loading || checkingHistory || !user || user.role !== "ADMIN") {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-500">Checking authentication...</p>
      </main>
    );
  }

  return (
    <>
      {/* Branch testing navigation */}
      <nav className="border-b border-gray-200 bg-white px-6 py-3">
        <Link
          href="/branches"
          className="text-sm font-medium text-gray-700 hover:text-black"
        >
          Branches
        </Link>
      </nav>

      {children}
    </>
  );
}
