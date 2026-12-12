import api, { ApiError } from '@/lib/axios';
import type { ApiResponse, CreatePaymentData } from '@/types';

export interface CreatePaymentPayload {
  order_id: number;
}

export const paymentService = {
  async createPayment(orderId: number): Promise<ApiResponse<CreatePaymentData>> {
    if (!Number.isInteger(orderId) || orderId <= 0) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        message: 'ID pesanan tidak valid.',
      });
    }

    const payload: CreatePaymentPayload = {
      order_id: orderId,
    };

    const response = await api.post<ApiResponse<CreatePaymentData>>(
      '/payments',
      payload
    );

    return response.data;
  },
};
