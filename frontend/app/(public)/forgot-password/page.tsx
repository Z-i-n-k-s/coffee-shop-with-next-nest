"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { forgotPasswordApi } from "../../services/auth/forgot-password.api";
import { ROUTES } from "../../constants/routes";

type Step = "email" | "code" | "password";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [step, setStep] =
    useState<Step>("email");

  const [email, setEmail] =
    useState("");

  const [code, setCode] =
    useState("");

  const [verificationId, setVerificationId] =
    useState<string | null>(null);

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  async function handleRequestCode() {
    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response =
        await forgotPasswordApi.requestCode(
          email.trim(),
        );

      setVerificationId(
        response.verificationId,
      );

      setMessage(response.message);
      setStep("code");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to send verification code.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode() {
    if (!verificationId) {
      setError("Verification request is missing.");
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      setError(
        "Enter the 6-digit verification code.",
      );
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response =
        await forgotPasswordApi.verifyCode(
          verificationId,
          code,
        );

      setMessage(response.message);
      setStep("password");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Invalid verification code.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSetPassword() {
    if (!verificationId) {
      setError("Verification request is missing.");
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

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response =
        await forgotPasswordApi.setNewPassword(
          verificationId,
          newPassword,
        );

      setMessage(response.message);

      setTimeout(() => {
        router.replace(ROUTES.PUBLIC.LOGIN);
      }, 1000);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to change password.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Forgot Password
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {step === "email" &&
              "Enter your email to receive a verification code."}

            {step === "code" &&
              "Enter the verification code sent to your email."}

            {step === "password" &&
              "Create a new password for your account."}
          </p>
        </div>

        {step === "email" && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="Enter your email"
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <button
              type="button"
              onClick={handleRequestCode}
              disabled={loading}
              className="w-full rounded-lg bg-black px-4 py-2 font-medium text-white disabled:opacity-50"
            >
              {loading
                ? "Sending..."
                : "Send Verification Code"}
            </button>
          </div>
        )}

        {step === "code" && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Verification Code
              </label>

              <input
                type="text"
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value.replace(
                      /\D/g,
                      "",
                    ),
                  )
                }
                maxLength={6}
                inputMode="numeric"
                placeholder="Enter 6-digit code"
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-lg tracking-widest outline-none focus:border-black"
              />
            </div>

            <button
              type="button"
              onClick={handleVerifyCode}
              disabled={loading}
              className="w-full rounded-lg bg-black px-4 py-2 font-medium text-white disabled:opacity-50"
            >
              {loading
                ? "Verifying..."
                : "Verify Code"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setVerificationId(null);
                setError("");
                setMessage("");
              }}
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
            >
              Change Email
            </button>
          </div>
        )}

        {step === "password" && (
          <div className="space-y-4">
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
                placeholder="Enter new password"
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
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
                placeholder="Confirm new password"
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <button
              type="button"
              onClick={handleSetPassword}
              disabled={loading}
              className="w-full rounded-lg bg-black px-4 py-2 font-medium text-white disabled:opacity-50"
            >
              {loading
                ? "Changing Password..."
                : "Change Password"}
            </button>
          </div>
        )}

        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p className="mt-4 text-sm text-green-600">
            {message}
          </p>
        )}

        <button
          type="button"
          onClick={() =>
            router.push(ROUTES.PUBLIC.LOGIN)
          }
          className="mt-6 text-sm text-gray-600 hover:text-black"
        >
          ← Back to Login
        </button>
      </div>
    </main>
  );
}