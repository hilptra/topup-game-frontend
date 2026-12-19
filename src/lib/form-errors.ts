import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { getApiErrorMessage, isApiError } from '@/lib/axios';

/**
 * Map Laravel 422 validation errors onto React Hook Form fields.
 * Returns true if at least one matching field error was mapped.
 */
export function applyApiValidationErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  allowedFields: readonly Path<T>[]
): boolean {
  if (!isApiError(error) || error.status !== 422 || !error.errors) {
    return false;
  }

  let mapped = false;

  for (const field of allowedFields) {
    const messages = error.errors[field];
    if (Array.isArray(messages) && messages.length > 0) {
      setError(field, { type: 'server', message: messages[0] });
      mapped = true;
    }
  }

  return mapped;
}

export function extractFormError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  allowedFields: readonly Path<T>[],
  fallback: string
): string | null {
  const mapped = applyApiValidationErrors(error, setError, allowedFields);
  if (mapped) {
    return null;
  }

  return getApiErrorMessage(error, fallback);
}

const AUTH_ROUTES = new Set(['/login', '/register', '/forgot-password', '/reset-password', '/verify-email']);
const SAFE_ORIGIN = 'https://app.local';
const CONTROL_CHARS_REGEX = /[\u0000-\u001f\u007f]/;
const ENCODED_SEPARATOR_REGEX = /%(2f|5c)/i;

export function getSafeRedirectPath(rawRedirect: string | null | undefined, fallback = '/'): string {
  if (!rawRedirect || CONTROL_CHARS_REGEX.test(rawRedirect)) {
    return fallback;
  }

  const trimmed = rawRedirect.trim();

  if (
    !trimmed ||
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes('\\') ||
    trimmed.includes('://') ||
    ENCODED_SEPARATOR_REGEX.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, SAFE_ORIGIN);
    if (parsed.origin !== SAFE_ORIGIN) {
      return fallback;
    }

    if (!parsed.pathname.startsWith('/') || parsed.pathname.startsWith('//')) {
      return fallback;
    }

    const normalizedPathname = parsed.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    if (AUTH_ROUTES.has(normalizedPathname)) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
