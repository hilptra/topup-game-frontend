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

  async resendVerification(): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>('/email/resend');
    return response.data;
  },
};
