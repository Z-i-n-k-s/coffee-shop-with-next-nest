"use client";

import { useAuth } from "../../hooks/use-auth";
import LogoutButton from "../../components/auth/logout-button";

export default function UserDashboardPage() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl bg-white p-8 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                User Dashboard
              </p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                Welcome, {user?.name}
              </h1>
            </div>

            <LogoutButton />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">
                Email
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {user?.email}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">
                Role
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {user?.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}