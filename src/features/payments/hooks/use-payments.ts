'use client';

import { useMutation } from '@tanstack/react-query';
import { paymentService } from '@/features/payments/services/payment.service';

export function useCreatePaymentMutation() {
  return useMutation({
    mutationFn: (orderId: number) => paymentService.createPayment(orderId),
    retry: false,
  });
}
