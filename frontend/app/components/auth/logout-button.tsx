"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "../../hooks/use-auth";
import { ROUTES } from "../../constants/routes";

export default function LogoutButton() {
  const router = useRouter();
  const { logout } = useAuth();

  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) {
      return;
    }

    setLoading(true);

    try {
      await logout();
    } finally {
      router.replace(ROUTES.LOGIN);
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Signing out..." : "Logout"}
    </button>
  );
}