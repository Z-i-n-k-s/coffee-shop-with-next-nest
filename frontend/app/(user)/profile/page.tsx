
"use client";

import { useState } from "react";

import { useAuth } from "../../hooks/use-auth";
import LogoutButton from "../../components/auth/logout-button";
import { changePasswordApi } from "../../services/user/change-password.api";

export default function UserProfilePage() {
    const { user, updateProfile } = useAuth();

    const [editing, setEditing] = useState(false);
    const [name, setName] = useState(user?.name ?? "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);

    const [code, setCode] = useState("");
    const [verifyingCode, setVerifyingCode] = useState(false);
    const [codeVerified, setCodeVerified] = useState(false);

    const [sendingCode, setSendingCode] = useState(false);
    const [verificationId, setVerificationId] =
        useState<string | null>(null);
    const [codeSent, setCodeSent] = useState(false);

    async function handleSave() {
        if (!name.trim()) {
            setError("Name cannot be empty.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            await updateProfile(name);
            setEditing(false);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to update profile.",
            );
        } finally {
            setSaving(false);
        }
    }
    async function handleChangePassword() {
        if (!verificationId || !codeVerified) {
            return;
        }

        if (!newPassword) {
            setError("New password is required.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setChangingPassword(true);
        setError("");

        try {
            await changePasswordApi.setNewPassword(
  verificationId,
  newPassword,
);

            setNewPassword("");
            setConfirmPassword("");
            setCode("");
            setVerificationId(null);
            setCodeVerified(false);
            setCodeSent(false);

            alert("Password changed successfully.");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to change password.",
            );
        } finally {
            setChangingPassword(false);
        }
    }
    async function handleVerifyCode() {
        if (!verificationId) {
            return;
        }

        if (!/^\d{6}$/.test(code)) {
            setError("Enter the 6-digit verification code.");
            return;
        }

        setVerifyingCode(true);
        setError("");

        try {
            await changePasswordApi.verifyCode(
                verificationId,
                code,
            );

            setCodeVerified(true);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Invalid verification code.",
            );
        } finally {
            setVerifyingCode(false);
        }
    }

    async function handleSendCode() {
        setSendingCode(true);
        setError("");

        try {
            const response =
                await changePasswordApi.requestCode();

            setVerificationId(
                response.verificationId,
            );

            setCodeSent(true);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to send verification code.",
            );
        } finally {
            setSendingCode(false);
        }
    }

    return (
        <main className="min-h-screen bg-gray-100 p-6">
            <div className="mx-auto max-w-4xl">
                <div className="rounded-2xl bg-white p-8 shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                User Profile
                            </p>

                            <h1 className="mt-1 text-3xl font-bold text-gray-900">
                                {user?.name}
                            </h1>
                        </div>

                        <LogoutButton />
                    </div>

                    <div className="mt-8 space-y-4">
                        <div className="rounded-xl border border-gray-200 p-5">
                            <p className="text-sm text-gray-500">
                                Name
                            </p>

                            {editing ? (
                                <input
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2"
                                />
                            ) : (
                                <p className="mt-1 font-medium text-gray-900">
                                    {user?.name}
                                </p>
                            )}
                        </div>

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

                        {error && (
                            <p className="text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        <div className="flex gap-3">
                            {!editing ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setName(user?.name ?? "");
                                        setError("");
                                        setEditing(true);
                                    }}
                                    className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
                                >
                                    Edit Name
                                </button>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                                    >
                                        {saving ? "Saving..." : "Save"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setName(user?.name ?? "");
                                            setError("");
                                            setEditing(false);
                                        }}
                                        disabled={saving}
                                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                                    >
                                        Cancel
                                    </button>
                                </>
                            )}
                        </div>

                        <div className="mt-8 rounded-xl border border-gray-200 p-5">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Change Password
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                A verification code will be sent to your email.
                            </p>

                            <button
                                type="button"
                                onClick={handleSendCode}
                                disabled={sendingCode}
                                className="mt-4 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                            >
                                {sendingCode
                                    ? "Sending..."
                                    : codeSent
                                        ? "Resend Verification Code"
                                        : "Send Verification Code"}
                            </button>

                            {verificationId && !codeVerified && (
                                <div className="mt-4">
                                    <label className="text-sm font-medium text-gray-700">
                                        Verification Code
                                    </label>

                                    <input
                                        value={code}
                                        onChange={(event) =>
                                            setCode(event.target.value)
                                        }
                                        maxLength={6}
                                        inputMode="numeric"
                                        placeholder="Enter 6-digit code"
                                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2"
                                    />

                                    <button
                                        type="button"
                                        onClick={handleVerifyCode}
                                        disabled={verifyingCode}
                                        className="mt-3 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                                    >
                                        {verifyingCode
                                            ? "Verifying..."
                                            : "Verify Code"}
                                    </button>
                                </div>
                            )}

                            {codeVerified && (
                                <p className="mt-3 text-sm text-green-600">
                                    Code verified successfully.
                                </p>
                            )}
                            {codeVerified && (
                                <div className="mt-4 space-y-3">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700">
                                            New Password
                                        </label>

                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(event) =>
                                                setNewPassword(event.target.value)
                                            }
                                            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2"
                                            placeholder="Enter new password"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-gray-700">
                                            Confirm Password
                                        </label>

                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(event) =>
                                                setConfirmPassword(event.target.value)
                                            }
                                            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2"
                                            placeholder="Confirm new password"
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleChangePassword}
                                        disabled={changingPassword}
                                        className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                                    >
                                        {changingPassword
                                            ? "Changing..."
                                            : "Change Password"}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
