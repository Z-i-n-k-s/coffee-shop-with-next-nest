"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "../../hooks/use-auth";
import { ROUTES } from "../../constants/routes";


export default function UnauthorizedPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(ROUTES.PUBLIC.LOGIN);
      return;
    }

    if (user.role === "ADMIN") {
      router.replace(ROUTES.ADMIN.DASHBOARD);
      return;
    }

    if (user.role === "USER") {
      router.replace(ROUTES.USER.DASHBOARD);
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-500">
          Checking authentication...
        </p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Unauthorized
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Redirecting you to your dashboard...
        </p>
      </div>
    </main>
  );
}