import { z } from 'zod';

export interface CheckoutSchemaLabels {
  accountLabel?: string;
  serverLabel?: string;
}

export function createCheckoutSchema(
  requiresServerId: boolean,
  labels?: CheckoutSchemaLabels
) {
  const accountLabel = labels?.accountLabel?.trim() || 'User ID game';
  const serverLabel = labels?.serverLabel?.trim() || 'Server ID';

  return z.object({
    game_account_id: z
      .string()
      .trim()
      .min(1, `${accountLabel} wajib diisi`)
      .max(100, `${accountLabel} maksimal 100 karakter`),
    game_server_id: requiresServerId
      ? z
          .string()
          .trim()
          .min(1, `${serverLabel} wajib diisi untuk game ini`)
          .max(100, `${serverLabel} maksimal 100 karakter`)
      : z
          .string()
          .trim()
          .max(100, `${serverLabel} maksimal 100 karakter`)
          .optional(),
  });
}

export type CheckoutFormInput = z.infer<ReturnType<typeof createCheckoutSchema>>;
