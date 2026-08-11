import { apiRequest } from "../api";

export interface RequestPasswordCodeResponse {
  message: string;
  verificationId: string;
}

export interface VerifyPasswordCodeResponse {
  message: string;
  verificationId: string;
}

export interface SetNewPasswordResponse {
  message: string;
}

export const changePasswordApi = {
  requestCode() {
    return apiRequest<RequestPasswordCodeResponse>(
      "/users/change-password/request-code",
      {
        method: "POST",
      },
    );
  },

  verifyCode(
    verificationId: string,
    code: string,
  ) {
    return apiRequest<VerifyPasswordCodeResponse>(
      "/users/change-password/verify-code",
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
    return apiRequest<SetNewPasswordResponse>(
      "/users/change-password/set-password",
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