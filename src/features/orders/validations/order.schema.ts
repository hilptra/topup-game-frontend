import { z } from 'zod';

export function createCheckoutSchema(requiresServerId: boolean) {
  return z.object({
    game_account_id: z
      .string()
      .trim()
      .min(1, 'User ID game wajib diisi')
      .max(100, 'User ID game maksimal 100 karakter'),
    game_server_id: requiresServerId
      ? z
          .string()
          .trim()
          .min(1, 'Server ID wajib diisi untuk game ini')
          .max(100, 'Server ID maksimal 100 karakter')
      : z
          .string()
          .trim()
          .max(100, 'Server ID maksimal 100 karakter')
          .optional(),
  });
}

export type CheckoutFormInput = z.infer<ReturnType<typeof createCheckoutSchema>>;
