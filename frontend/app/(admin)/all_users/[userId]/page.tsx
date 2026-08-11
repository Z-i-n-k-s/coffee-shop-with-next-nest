"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import {
  AdminUserDetails,
  viewUserApi,
} from "../../../services/admin/view-user.api";

import {
  changeRoleApi,
  UserRole,
} from "../../../services/admin/change-role.api";

import { suspendUserApi } from "../../../services/admin/suspend-user.api";

export default function ViewUserPage() {
  const params = useParams();
  const userId = params.userId as string;

  const [user, setUser] =
    useState<AdminUserDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [changingRole, setChangingRole] =
    useState(false);

  const [changingStatus, setChangingStatus] =
    useState(false);

  const [pendingRole, setPendingRole] =
    useState<UserRole | null>(null);

  const [pendingStatus, setPendingStatus] =
    useState<boolean | null>(null);

  /*
   * ==================================================
   * LOAD USER
   * ==================================================
   */

  async function loadUser() {
    if (!userId) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response =
        await viewUserApi.getUser(userId);

      setUser(response);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load user.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUser();
  }, [userId]);

  /*
   * ==================================================
   * CHANGE ROLE
   * ==================================================
   */

  async function handleRoleChange() {
    if (!user || !pendingRole) {
      return;
    }

    setChangingRole(true);
    setError("");

    try {
      await changeRoleApi.changeRole(
        user._id,
        pendingRole,
      );

      setPendingRole(null);

      await loadUser();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to change user role.",
      );
    } finally {
      setChangingRole(false);
    }
  }

  /*
   * ==================================================
   * CHANGE STATUS
   * ==================================================
   */

  async function handleStatusChange() {
    if (!user || pendingStatus === null) {
      return;
    }

    setChangingStatus(true);
    setError("");

    try {
      if (pendingStatus) {
        /*
         * Current user is suspended.
         * Activate / unsuspend.
         */
        await suspendUserApi.unsuspend(
          user._id,
        );
      } else {
        /*
         * Current user is active.
         * Suspend.
         */
        await suspendUserApi.suspend(
          user._id,
        );
      }

      setPendingStatus(null);

      /*
       * Fetch the updated user from backend.
       */
      await loadUser();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update user status.",
      );
    } finally {
      setChangingStatus(false);
    }
  }

  /*
   * ==================================================
   * INITIAL LOADING
   * ==================================================
   */

  if (loading && !user) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex min-h-[300px] items-center justify-center rounded-2xl bg-white shadow">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />

              <p className="text-sm text-gray-500">
                Loading user...
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /*
   * ==================================================
   * LOAD ERROR
   * ==================================================
   */

  if (error && !user) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-4xl">

        {/* ==================================================
            PAGE HEADER
            ================================================== */}

        <div className="mb-8">
          <p className="text-sm text-gray-500">
            Administration
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            User Details
          </h1>
        </div>

        {/* ==================================================
            ERROR
            ================================================== */}

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ==================================================
            USER CARD
            ================================================== */}

        <div className="rounded-2xl bg-white p-8 shadow">

          {/* USER HEADER */}

          <div className="mb-8 flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {user.name}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {user.email}
              </p>
            </div>

            <span
              className={
                user.isActive
                  ? "rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700"
                  : "rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700"
              }
            >
              {user.isActive
                ? "Active"
                : "Suspended"}
            </span>
          </div>

          {/* USER INFORMATION */}

          <div className="grid gap-4 sm:grid-cols-2">

            {/* NAME */}

            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">
                Name
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {user.name}
              </p>
            </div>

            {/* EMAIL */}

            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">
                Email
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {user.email}
              </p>
            </div>

            {/* ROLE */}

            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">
                Role
              </p>

              <select
                value={user.role}
                disabled={
                  changingRole ||
                  changingStatus ||
                  loading
                }
                onChange={(event) => {
                  const role =
                    event.target.value as UserRole;

                  if (role === user.role) {
                    return;
                  }

                  setPendingRole(role);
                }}
                className="mt-2 rounded-lg border border-gray-300 px-3 py-2 font-medium text-gray-900 outline-none transition focus:border-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="USER">
                  USER
                </option>

                <option value="ADMIN">
                  ADMIN
                </option>
              </select>
            </div>

            {/* STATUS */}

            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">
                Status
              </p>

              <div className="mt-2 flex items-center gap-3">

                <span
                  className={
                    user.isActive
                      ? "font-medium text-green-600"
                      : "font-medium text-red-600"
                  }
                >
                  {user.isActive
                    ? "Active"
                    : "Suspended"}
                </span>

                <button
                  type="button"
                  disabled={
                    changingStatus ||
                    changingRole ||
                    loading
                  }
                  onClick={() =>
                    setPendingStatus(
                      !user.isActive,
                    )
                  }
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {user.isActive
                    ? "Suspend"
                    : "Activate"}
                </button>
              </div>
            </div>

            {/* JOINED */}

            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">
                Joined
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {new Date(
                  user.createdAt,
                ).toLocaleString()}
              </p>
            </div>

            {/* UPDATED */}

            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">
                Last Updated
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {new Date(
                  user.updatedAt,
                ).toLocaleString()}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* ==================================================
          ROLE CONFIRMATION MODAL
          ================================================== */}

      {pendingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-5">
              <h2 className="text-xl font-bold text-gray-900">
                Change User Role
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                You are about to change the role of{" "}
                <span className="font-semibold text-gray-900">
                  {user.name}
                </span>
                .
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  Current role
                </span>

                <span className="font-semibold text-gray-900">
                  {user.role}
                </span>
              </div>

              <div className="my-3 border-t border-gray-200" />

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  New role
                </span>

                <span className="font-semibold text-gray-900">
                  {pendingRole}
                </span>
              </div>

            </div>

            <p className="mt-4 text-sm text-gray-500">
              This change will take effect immediately.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                disabled={changingRole}
                onClick={() =>
                  setPendingRole(null)
                }
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={changingRole}
                onClick={handleRoleChange}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {changingRole ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-white" />
                    Saving...
                  </span>
                ) : (
                  "Confirm Change"
                )}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* ==================================================
          STATUS CONFIRMATION MODAL
          ================================================== */}

      {pendingStatus !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-5">

              <h2 className="text-xl font-bold text-gray-900">
                {pendingStatus
                  ? "Activate User"
                  : "Suspend User"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Are you sure you want to{" "}
                <span className="font-semibold text-gray-900">
                  {pendingStatus
                    ? "activate"
                    : "suspend"}
                </span>{" "}
                <span className="font-semibold text-gray-900">
                  {user.name}
                </span>
                ?
              </p>

            </div>

            <div
              className={
                pendingStatus
                  ? "rounded-xl bg-green-50 p-4 text-sm text-green-700"
                  : "rounded-xl bg-red-50 p-4 text-sm text-red-700"
              }
            >
              {pendingStatus
                ? "The user will be able to access the system again."
                : "The user will no longer be able to access the system."}
            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                disabled={changingStatus}
                onClick={() =>
                  setPendingStatus(null)
                }
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={changingStatus}
                onClick={handleStatusChange}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {changingStatus ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-white" />
                    Saving...
                  </span>
                ) : (
                  "Confirm"
                )}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* ==================================================
          UPDATE LOADING OVERLAY
          ================================================== */}

      {(changingRole || changingStatus) && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20">

          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-xl">

            <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-200 border-t-gray-900" />

            <p className="text-sm font-medium text-gray-700">
              Updating user...
            </p>

          </div>
        </div>
      )}

    </main>
  );
}