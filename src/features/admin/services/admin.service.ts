import type { AxiosRequestConfig } from 'axios';
import api from '@/lib/axios';
import { buildAdminDashboardQueryParams } from '@/features/admin/utils/admin-dashboard';
import type {
  AdminDashboardData,
  AdminDashboardQueryParams,
  ApiResponse,
} from '@/types';

export const adminService = {
  async getDashboard(
    params?: AdminDashboardQueryParams,
    config?: AxiosRequestConfig
  ): Promise<AdminDashboardData> {
    const queryParams = buildAdminDashboardQueryParams(params);
    const response = await api.get<ApiResponse<AdminDashboardData>>(
      '/admin/dashboard',
      {
        ...config,
        params: queryParams,
      }
    );

    return response.data.data;
  },
};
