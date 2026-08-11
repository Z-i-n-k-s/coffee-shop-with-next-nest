import { apiRequest } from "../api";

export interface ForgotPasswordCodeResponse {
  message: string;
  verificationId: string;
}

export interface VerifyForgotPasswordCodeResponse {
  message: string;
  verificationId: string;
}

export interface ForgotPasswordResetResponse {
  message: string;
}

export const forgotPasswordApi = {
  requestCode(email: string) {
    return apiRequest<ForgotPasswordCodeResponse>(
      "/auth/forgot-password/request-code",
      {
        method: "POST",
        body: JSON.stringify({
          email,
        }),
      },
    );
  },

  verifyCode(
    verificationId: string,
    code: string,
  ) {
    return apiRequest<VerifyForgotPasswordCodeResponse>(
      "/auth/forgot-password/verify-code",
      {
        method: "POST",
        body: JSON.stringify({
          verificationId,
          code,
        }),
      },
    );
  },

  setNewPassword(
    verificationId: string,
    newPassword: string,
  ) {
    return apiRequest<ForgotPasswordResetResponse>(
      "/auth/forgot-password/set-password",
      {
        method: "POST",
        body: JSON.stringify({
          verificationId,
          newPassword,
        }),
      },
    );
  },
};