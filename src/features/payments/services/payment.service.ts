import api, { ApiError } from '@/lib/axios';
import type { ApiResponse, CreatePaymentData } from '@/types';

const CREATE_PAYMENT_TIMEOUT_MS = 40_000;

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

    // Align client timeout above backend MidtransSnapClient cURL limit (10s connect + 30s request).
    const response = await api.post<ApiResponse<CreatePaymentData>>(
      '/payments',
      payload,
      { timeout: CREATE_PAYMENT_TIMEOUT_MS }
    );

    return response.data;
  },
};
