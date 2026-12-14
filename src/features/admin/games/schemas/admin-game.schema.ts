import { z } from 'zod';
import type {
  AdminGame,
  CreateAdminGamePayload,
  UpdateAdminGamePayload,
} from '@/types';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONTROL_CHAR_REGEX = /[\x00-\x1F\x7F]/;

export function isValidAdminGameThumbnail(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === '') {
    return true;
  }

  if (
    CONTROL_CHAR_REGEX.test(trimmed) ||
    trimmed.includes('\\') ||
    trimmed.includes('..')
  ) {
    return false;
  }

  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && trimmed.startsWith('/images/');
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const adminGameFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nama game wajib diisi.')
    .max(255, 'Nama game maksimal 255 karakter.'),
  slug: z
    .string()
    .trim()
    .max(255, 'Slug maksimal 255 karakter.')
    .refine(
      (value) => value === '' || SLUG_REGEX.test(value),
      'Slug harus lowercase kebab-case (huruf kecil, angka, dan tanda hubung).'
    ),
  thumbnail: z
    .string()
    .trim()
    .max(255, 'Thumbnail maksimal 255 karakter.')
    .refine(
      isValidAdminGameThumbnail,
      'Thumbnail harus diawali /images/ atau berupa URL HTTP/HTTPS yang valid.'
    ),
  requires_server_id: z.boolean(),
  is_active: z.boolean(),
  platform_ids: z.array(z.number().int().positive()),
  genre_ids: z.array(z.number().int().positive()),
  tag_ids: z.array(z.number().int().positive()),
});

export type AdminGameFormValues = z.infer<typeof adminGameFormSchema>;

function normalizeSortedIds(ids: readonly number[] | undefined): number[] {
  if (!ids || ids.length === 0) {
    return [];
  }

  return Array.from(new Set(ids)).sort((a, b) => a - b);
}

function areIdArraysEqual(
  a: readonly number[] | undefined,
  b: readonly number[] | undefined
): boolean {
  const left = normalizeSortedIds(a);
  const right = normalizeSortedIds(b);

  if (left.length !== right.length) {
    return false;
  }

  return left.every((value, index) => value === right[index]);
}

export function buildCreateAdminGamePayload(
  values: AdminGameFormValues
): CreateAdminGamePayload {
  const trimmedSlug = values.slug.trim();
  const trimmedThumbnail = values.thumbnail.trim();

  return {
    name: values.name.trim(),
    ...(trimmedSlug !== '' ? { slug: trimmedSlug } : {}),
    thumbnail: trimmedThumbnail !== '' ? trimmedThumbnail : null,
    requires_server_id: values.requires_server_id,
    is_active: values.is_active,
    platform_ids: normalizeSortedIds(values.platform_ids),
    genre_ids: normalizeSortedIds(values.genre_ids),
    tag_ids: normalizeSortedIds(values.tag_ids),
  };
}

export function buildUpdateAdminGamePayload(
  values: AdminGameFormValues,
  initialGame: AdminGame
): UpdateAdminGamePayload {
  const payload: UpdateAdminGamePayload = {};
  const trimmedName = values.name.trim();
  const trimmedSlug = values.slug.trim();
  const trimmedThumbnail = values.thumbnail.trim();
  const normalizedThumbnail = trimmedThumbnail !== '' ? trimmedThumbnail : null;

  if (trimmedName !== initialGame.name) {
    payload.name = trimmedName;
  }

  if (trimmedSlug !== '' && trimmedSlug !== initialGame.slug) {
    payload.slug = trimmedSlug;
  }

  if (normalizedThumbnail !== (initialGame.thumbnail ?? null)) {
    payload.thumbnail = normalizedThumbnail;
  }

  if (values.requires_server_id !== initialGame.requires_server_id) {
    payload.requires_server_id = values.requires_server_id;
  }

  if (values.is_active !== initialGame.is_active) {
    payload.is_active = values.is_active;
  }

  if (!areIdArraysEqual(values.platform_ids, initialGame.platform_ids)) {
    payload.platform_ids = normalizeSortedIds(values.platform_ids);
  }

  if (!areIdArraysEqual(values.genre_ids, initialGame.genre_ids)) {
    payload.genre_ids = normalizeSortedIds(values.genre_ids);
  }

  if (!areIdArraysEqual(values.tag_ids, initialGame.tag_ids)) {
    payload.tag_ids = normalizeSortedIds(values.tag_ids);
  }

  return payload;
}
