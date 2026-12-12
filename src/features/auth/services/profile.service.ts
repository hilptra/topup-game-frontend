import api from '@/lib/axios';
import type { ApiResponse, User } from '@/types';

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export const profileService = {
  async getMe(): Promise<User> {
    const response = await api.get<ApiResponse<{ user: User }>>('/me');
    return response.data.data.user;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<ApiResponse<{ user: User }>> {
    const response = await api.put<ApiResponse<{ user: User }>>('/profile', payload);
    return response.data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<ApiResponse<User>> {
    const response = await api.put<ApiResponse<User>>('/profile/password', payload);
    return response.data;
  },
};
