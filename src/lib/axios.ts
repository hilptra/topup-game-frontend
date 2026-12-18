import axios, { AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { clearStoredToken, getStoredToken } from '@/lib/token-storage';
import type { ApiErrorCode, ApiErrorResponse } from '@/types';

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuth?: boolean;
  }
}

const API_TIMEOUT_MS = 15_000;

function extractAuthorizationHeader(headers: AxiosRequestConfig['headers']): string | undefined {
  if (!headers) {
    return undefined;
  }

  if (typeof (headers as { get?: unknown }).get === 'function') {
    const value = (headers as { get: (name: string) => unknown }).get('Authorization');
    return typeof value === 'string' ? value : undefined;
  }

  const record = headers as Record<string, unknown>;
  const value = record.Authorization ?? record.authorization;
  return typeof value === 'string' ? value : undefined;
}

export class ApiError extends Error {
  public readonly status?: number;
  public readonly code: ApiErrorCode;
  public readonly errors?: Record<string, string[]>;
  public readonly retryAfterSeconds?: number;

  constructor(params: {
    message: string;
    code: ApiErrorCode;
    status?: number;
    errors?: Record<string, string[]>;
    retryAfterSeconds?: number;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.errors = params.errors;
    this.retryAfterSeconds = params.retryAfterSeconds;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isApiError(error)) {
    return error.message;
  }

  return fallback;
}

function resolveApiBaseUrl(rawUrl: string | undefined): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return null;
  }

  const isValidPrefix =
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/');

  if (!isValidPrefix) {
    return null;
  }

  const withoutTrailingSlash = trimmed.replace(/\/+$/, '');
  return withoutTrailingSlash.endsWith('/api')
    ? withoutTrailingSlash
    : `${withoutTrailingSlash}/api`;
}

const resolvedBaseUrl = resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);

if (process.env.NODE_ENV === 'development' && !resolvedBaseUrl) {
  console.warn(
    '[axios] NEXT_PUBLIC_API_URL belum dikonfigurasi atau tidak valid. Pastikan URL backend Laravel (mis. http://127.0.0.1:8000/api) terpasang.'
  );
}

const api = axios.create({
  baseURL: resolvedBaseUrl ?? undefined,
  timeout: API_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (!config.baseURL) {
    return Promise.reject(
      new ApiError({
        code: 'CONFIGURATION_ERROR',
        message: 'Konfigurasi layanan API tidak valid. Silakan hubungi administrator.',
      })
    );
  }

  // Note: Bearer token is stored in localStorage to match Sanctum PAT auth.
  // Avoid any unsafe HTML injection (XSS) anywhere in the client, as scripts in
  // the same origin can read localStorage.
  if (!config.skipAuth) {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

function parseRetryAfterSeconds(headers: AxiosResponse['headers'] | undefined): number | undefined {
  const raw = headers?.['retry-after'];
  if (raw === undefined || raw === null) {
    return undefined;
  }

  const parsed = Number.parseInt(String(raw), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

const UNSAFE_ERROR_PATTERNS =
  /(sqlstate|queryexception|pdoexception|stack trace|fatal error|bearer\s+[a-z0-9._|-]+|[a-z]:\\|\/var\/www\/|\/home\/)/i;

function sanitizeServerErrorMessage(rawMessage: unknown): string | undefined {
  if (typeof rawMessage !== 'string') {
    return undefined;
  }

  const trimmed = rawMessage.trim();
  if (!trimmed || trimmed.length > 240 || UNSAFE_ERROR_PATTERNS.test(trimmed)) {
    return undefined;
  }

  return trimmed;
}

function normalizeAxiosError(error: AxiosError<Partial<ApiErrorResponse>>): ApiError {
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ApiError({
      code: 'TIMEOUT',
      message: 'Permintaan memakan waktu terlalu lama. Silakan coba lagi.',
    });
  }

  const response = error.response;
  if (!response) {
    return new ApiError({
      code: 'NETWORK_ERROR',
      message: 'Gagal terhubung ke server. Periksa koneksi internet Anda dan coba lagi.',
    });
  }

  const status = response.status;
  const serverMessage = sanitizeServerErrorMessage(response.data?.message);

  if (status === 401) {
    const sentAuth = extractAuthorizationHeader(error.config?.headers);
    const currentToken = getStoredToken();

    // Only clear active token if the failing request carried that same active token;
    // never let a late 401 from a stale request wipe a newly established session.
    if (currentToken && sentAuth === `Bearer ${currentToken}`) {
      clearStoredToken();
    }

    return new ApiError({
      status,
      code: 'UNAUTHORIZED',
      message: serverMessage ?? 'Sesi Anda telah berakhir. Silakan masuk kembali.',
    });
  }

  if (status === 403) {
    return new ApiError({
      status,
      code: 'FORBIDDEN',
      message: serverMessage ?? 'Anda tidak memiliki izin untuk mengakses data ini.',
    });
  }

  if (status === 404) {
    return new ApiError({
      status,
      code: 'NOT_FOUND',
      message: serverMessage ?? 'Data yang diminta tidak ditemukan.',
    });
  }

  if (status === 409) {
    return new ApiError({
      status,
      code: 'CONFLICT',
      message: serverMessage ?? 'Permintaan sedang diproses. Silakan coba beberapa saat lagi.',
    });
  }

  if (status === 422) {
    return new ApiError({
      status,
      code: 'VALIDATION_ERROR',
      message: serverMessage ?? 'Data yang dimasukkan tidak valid. Silakan periksa kembali.',
      errors: response.data?.errors,
    });
  }

  if (status === 429) {
    return new ApiError({
      status,
      code: 'RATE_LIMITED',
      message: serverMessage ?? 'Terlalu banyak permintaan. Silakan tunggu sebentar sebelum mencoba lagi.',
      retryAfterSeconds: parseRetryAfterSeconds(response.headers),
    });
  }

  if (status >= 500) {
    return new ApiError({
      status,
      code: 'SERVER_ERROR',
      message: 'Terjadi gangguan pada server. Silakan coba beberapa saat lagi.',
    });
  }

  return new ApiError({
    status,
    code: 'UNKNOWN_ERROR',
    message: serverMessage ?? 'Terjadi kesalahan saat memproses permintaan.',
  });
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isCancel(error) ||
      (error instanceof Error && error.name === 'AbortError')
    ) {
      return Promise.reject(error);
    }

    if (isApiError(error)) {
      return Promise.reject(error);
    }

    if (axios.isAxiosError<Partial<ApiErrorResponse>>(error)) {
      return Promise.reject(normalizeAxiosError(error));
    }

    return Promise.reject(
      new ApiError({
        code: 'UNKNOWN_ERROR',
        message: 'Terjadi kesalahan tidak terduga. Silakan coba beberapa saat lagi.',
      })
    );
  }
);

export default api;
