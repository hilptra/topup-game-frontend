import { z } from 'zod';
import type {
  AdminProduct,
  CreateAdminProductPayload,
  UpdateAdminProductPayload,
} from '@/types';

const DECIMAL_REGEX = /^\d+(?:\.\d{1,2})?$/;
const MAX_WHOLE_DIGITS = 10;
const ZERO_CENTS_KEY = '000000000000';
const MAX_CENTS_KEY = '999999999999';
const MAX_SORT_ORDER = 2_147_483_647;

export function parseDecimalToCentsKey(
  raw: string | null | undefined
): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw.trim();
  if (!DECIMAL_REGEX.test(trimmed)) {
    return null;
  }

  const [wholePartRaw, fractionPart = ''] = trimmed.split('.');
  const wholePart = wholePartRaw.replace(/^0+(?=\d)/, '');
  if (wholePart.length > MAX_WHOLE_DIGITS) {
    return null;
  }

  return `${wholePart.padStart(MAX_WHOLE_DIGITS, '0')}${fractionPart.padEnd(2, '0')}`;
}

export function isValidAdminProductPrice(raw: string): boolean {
  const key = parseDecimalToCentsKey(raw);
  return key !== null && key > ZERO_CENTS_KEY && key <= MAX_CENTS_KEY;
}

export function isValidAdminProductBasePrice(raw: string): boolean {
  if (raw.trim() === '') {
    return true;
  }

  const key = parseDecimalToCentsKey(raw);
  return key !== null && key >= ZERO_CENTS_KEY && key <= MAX_CENTS_KEY;
}

export const adminProductFormSchema = z.object({
  game_id: z
    .number({ message: 'Game wajib dipilih.' })
    .int('Game tidak valid.')
    .positive('Game wajib dipilih.'),
  name: z
    .string()
    .trim()
    .min(1, 'Nama produk wajib diisi.')
    .max(255, 'Nama produk maksimal 255 karakter.'),
  price: z
    .string()
    .trim()
    .min(1, 'Harga produk wajib diisi.')
    .refine(
      (value) => DECIMAL_REGEX.test(value),
      'Harga harus berupa angka dengan maksimal 2 angka desimal.'
    )
    .refine(
      isValidAdminProductPrice,
      'Harga harus lebih besar dari 0 dan maksimal 9.999.999.999,99.'
    ),
  base_price: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || DECIMAL_REGEX.test(value),
      'Harga modal harus berupa angka dengan maksimal 2 angka desimal.'
    )
    .refine(
      isValidAdminProductBasePrice,
      'Harga modal minimal 0 dan maksimal 9.999.999.999,99.'
    ),
  product_type: z.enum(['currency', 'membership', 'wallet_balance'], {
    message: 'Tipe produk tidak valid.',
  }),
  sort_order: z
    .number({ message: 'Urutan harus berupa angka.' })
    .int('Urutan harus bilangan bulat.')
    .min(0, 'Urutan minimal 0.')
    .max(MAX_SORT_ORDER, `Urutan maksimal ${MAX_SORT_ORDER}.`),
  is_active: z.boolean(),
});

export type AdminProductFormValues = z.infer<typeof adminProductFormSchema>;

export function buildCreateAdminProductPayload(
  values: AdminProductFormValues
): CreateAdminProductPayload {
  const trimmedBasePrice = values.base_price.trim();

  return {
    game_id: values.game_id,
    name: values.name.trim(),
    price: values.price.trim(),
    base_price: trimmedBasePrice !== '' ? trimmedBasePrice : null,
    product_type: values.product_type,
    sort_order: values.sort_order,
    is_active: values.is_active,
  };
}

export function buildUpdateAdminProductPayload(
  values: AdminProductFormValues,
  initialProduct: AdminProduct
): UpdateAdminProductPayload {
  const payload: UpdateAdminProductPayload = {};
  const trimmedName = values.name.trim();
  const trimmedPrice = values.price.trim();
  const trimmedBasePrice = values.base_price.trim();

  if (values.game_id !== initialProduct.game_id) {
    payload.game_id = values.game_id;
  }

  if (trimmedName !== initialProduct.name) {
    payload.name = trimmedName;
  }

  if (
    parseDecimalToCentsKey(trimmedPrice) !==
    parseDecimalToCentsKey(initialProduct.price)
  ) {
    payload.price = trimmedPrice;
  }

  const nextBaseKey =
    trimmedBasePrice === '' ? null : parseDecimalToCentsKey(trimmedBasePrice);
  const initialBaseKey = parseDecimalToCentsKey(initialProduct.base_price);

  if (nextBaseKey !== initialBaseKey) {
    payload.base_price = trimmedBasePrice !== '' ? trimmedBasePrice : null;
  }

  if (values.product_type !== initialProduct.product_type) {
    payload.product_type = values.product_type;
  }

  if (values.sort_order !== initialProduct.sort_order) {
    payload.sort_order = values.sort_order;
  }

  if (values.is_active !== initialProduct.is_active) {
    payload.is_active = values.is_active;
  }

  return payload;
}
