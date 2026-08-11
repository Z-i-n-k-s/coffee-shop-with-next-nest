"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    AdminUser,
    listUsersApi,
} from "../../services/admin/list-users.api";

export default function AdminUsersPage() {
    const router = useRouter();
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");



    useEffect(() => {
        let active = true;

        async function loadUsers() {
            try {
                const response = await listUsersApi.getUsers();

                console.log("ADMIN USERS RESPONSE:", response);
                console.log("FIRST USER:", response?.[0]);

                if (active) {
                    setUsers(Array.isArray(response) ? response : []);
                }
            } catch (error) {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load users.",
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadUsers();

        return () => {
            active = false;
        };
    }, []);

    return (
        <main className="min-h-screen bg-gray-100 p-6">
            <div className="mx-auto max-w-6xl">
                <div className="mb-8">
                    <p className="text-sm text-gray-500">
                        Administration
                    </p>

                    <h1 className="mt-1 text-3xl font-bold text-gray-900">
                        All Users
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        View and manage registered users.
                    </p>
                </div>

                {loading && (
                    <div className="rounded-xl bg-white p-6 shadow">
                        <p className="text-sm text-gray-500">
                            Loading users...
                        </p>
                    </div>
                )}

                {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    <div className="overflow-hidden rounded-2xl bg-white shadow">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="border-b border-gray-200 bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                                            Name
                                        </th>

                                        <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                                            Email
                                        </th>

                                        <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                                            Role
                                        </th>

                                        <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                                            Status
                                        </th>

                                        <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                                            Joined
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {users.map((user) => (
                                        <tr
                                            key={user._id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-6 py-4">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.push(`/all_users/${user._id}`)
                                                    }
                                                    className="font-medium text-gray-900 hover:underline"
                                                >
                                                    {user.name}
                                                </button>
                                            </td>

                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {user.email}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="text-sm font-medium text-gray-700">
                                                    {user.role}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={
                                                        user.isActive
                                                            ? "text-sm font-medium text-green-600"
                                                            : "text-sm font-medium text-red-600"
                                                    }
                                                >
                                                    {user.isActive
                                                        ? "Active"
                                                        : "Suspended"}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {new Date(
                                                    user.createdAt,
                                                ).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {users.length === 0 && (
                            <div className="p-8 text-center text-sm text-gray-500">
                                No users found.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}