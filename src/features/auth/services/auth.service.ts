import type { EmailVerificationParams } from '@/features/auth/utils/email-verification';
import api from '@/lib/axios';
import type { ApiResponse, AuthData } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface MessageResponse {
  message: string;
}

export type EmailVerificationStatus = 'verified' | 'already_verified';

export interface EmailVerificationResponse {
  status: EmailVerificationStatus;
  message: string;
}

export type ResendVerificationStatus = 'verification_link_sent' | 'already_verified';

export interface ResendVerificationResponse {
  status?: ResendVerificationStatus;
  message: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<ApiResponse<AuthData>> {
    const response = await api.post<ApiResponse<AuthData>>('/auth/login', payload);
    return response.data;
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<AuthData>> {
    const response = await api.post<ApiResponse<AuthData>>('/auth/register', payload);
    return response.data;
  },

  async logout(): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>('/auth/logout');
    return response.data;
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>('/auth/forgot-password', payload);
    return response.data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>('/auth/reset-password', payload);
    return response.data;
  },

  async verifyEmail(
    params: EmailVerificationParams
  ): Promise<EmailVerificationResponse> {
    const response = await api.get<{
      status?: unknown;
      message?: unknown;
    }>(
      `/email/verify/${encodeURIComponent(params.id)}/${encodeURIComponent(params.hash)}`,
      {
        params: {
          expires: params.expires,
          signature: params.signature,
        },
        skipAuth: true,
      }
    );

    const status: EmailVerificationStatus =
      response.data?.status === 'already_verified' ? 'already_verified' : 'verified';

    const message =
      typeof response.data?.message === 'string' && response.data.message.trim()
        ? response.data.message.trim()
        : status === 'already_verified'
          ? 'Email sudah terverifikasi.'
          : 'Verifikasi Email Berhasil.';

    return { status, message };
  },

  async resendVerification(): Promise<ResendVerificationResponse> {
    const response = await api.post<ResendVerificationResponse>('/email/resend');
    return response.data;
  },
};
