import { isApiError } from '@/lib/axios';

export interface EmailVerificationParams {
  id: string;
  hash: string;
  expires: string;
  signature: string;
}

export const RESEND_COOLDOWN_SECONDS = 60;

const JUST_REGISTERED_EMAIL_KEY = 'topup_just_registered_email';
const POSITIVE_INT_REGEX = /^[1-9]\d*$/;
const DIGITS_ONLY_REGEX = /^\d+$/;
const SAFE_TOKEN_SEGMENT_REGEX = /^[^\s/\\]+$/;
const CONTROL_CHARS_REGEX = /[\u0000-\u001f\u007f]/;

interface ParamSource {
  get(name: string): string | null;
}

function readStrictParam(source: ParamSource, name: string): string | null {
  const value = source.get(name);
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed || CONTROL_CHARS_REGEX.test(trimmed)) {
    return null;
  }

  return trimmed;
}

export function parseEmailVerificationParams(
  source: ParamSource
): EmailVerificationParams | null {
  const id = readStrictParam(source, 'id');
  const hash = readStrictParam(source, 'hash');
  const expires = readStrictParam(source, 'expires');
  const signature = readStrictParam(source, 'signature');

  if (!id || !hash || !expires || !signature) {
    return null;
  }

  if (!POSITIVE_INT_REGEX.test(id) || !DIGITS_ONLY_REGEX.test(expires)) {
    return null;
  }

  if (
    !SAFE_TOKEN_SEGMENT_REGEX.test(hash) ||
    !SAFE_TOKEN_SEGMENT_REGEX.test(signature)
  ) {
    return null;
  }

  return { id, hash, expires, signature };
}

export type VerificationErrorKind =
  | 'invalid_or_expired'
  | 'rate_limited'
  | 'network_or_server';

export interface ClassifiedVerificationError {
  kind: VerificationErrorKind;
  message: string;
  canRetry: boolean;
  retryAfterSeconds?: number;
}

export function classifyVerificationError(
  error: unknown
): ClassifiedVerificationError {
  if (isApiError(error)) {
    if (error.status === 403 || error.status === 404 || error.status === 422) {
      return {
        kind: 'invalid_or_expired',
        message:
          'Tautan verifikasi tidak valid atau sudah kedaluwarsa. Silakan minta tautan verifikasi baru dari halaman Profil.',
        canRetry: false,
      };
    }

    if (error.code === 'RATE_LIMITED' || error.status === 429) {
      const waitNote = error.retryAfterSeconds
        ? ` Silakan tunggu sekitar ${error.retryAfterSeconds} detik sebelum mencoba lagi.`
        : ' Silakan tunggu beberapa saat sebelum mencoba lagi.';

      return {
        kind: 'rate_limited',
        message: `Terlalu banyak percobaan verifikasi.${waitNote}`,
        canRetry: true,
        retryAfterSeconds: error.retryAfterSeconds,
      };
    }

    if (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT') {
      return {
        kind: 'network_or_server',
        message:
          'Gagal terhubung ke server untuk memverifikasi email. Periksa koneksi internet Anda lalu coba lagi.',
        canRetry: true,
      };
    }

    if (error.status !== undefined && error.status >= 500) {
      return {
        kind: 'network_or_server',
        message:
          'Terjadi gangguan sementara pada server saat memverifikasi email. Silakan coba beberapa saat lagi.',
        canRetry: true,
      };
    }
  }

  return {
    kind: 'network_or_server',
    message:
      'Gagal memproses verifikasi email saat ini. Silakan coba beberapa saat lagi.',
    canRetry: true,
  };
}

export function resolveResendCooldownSeconds(retryAfterSeconds?: number): number {
  const raw =
    typeof retryAfterSeconds === 'number' && Number.isFinite(retryAfterSeconds)
      ? Math.ceil(retryAfterSeconds)
      : RESEND_COOLDOWN_SECONDS;

  return Math.min(Math.max(raw, 5), 300);
}

export function markJustRegisteredEmail(email: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return;
  }

  try {
    sessionStorage.setItem(JUST_REGISTERED_EMAIL_KEY, normalized);
  } catch {
    // Abaikan error storage
  }
}

export function hasJustRegisteredEmail(email: string | null | undefined): boolean {
  if (typeof window === 'undefined' || !email) {
    return false;
  }

  try {
    const stored = sessionStorage.getItem(JUST_REGISTERED_EMAIL_KEY);
    return stored !== null && stored === email.trim().toLowerCase();
  } catch {
    return false;
  }
}

export function clearJustRegisteredEmail(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    sessionStorage.removeItem(JUST_REGISTERED_EMAIL_KEY);
  } catch {
    // Abaikan error storage
  }
}
