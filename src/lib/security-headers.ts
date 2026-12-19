export interface SecurityHeaderEntry {
  key: string;
  value: string;
}

const MIDTRANS_SANDBOX_APP_ORIGIN = 'https://app.sandbox.midtrans.com';
const MIDTRANS_SANDBOX_API_ORIGIN = 'https://api.sandbox.midtrans.com';

export function resolveApiConnectOrigin(rawUrl: string | undefined): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
  } catch {
    return null;
  }

  return null;
}

export function buildContentSecurityPolicy(apiUrl?: string): string {
  const apiOrigin = resolveApiConnectOrigin(apiUrl);
  const connectSources = [
    "'self'",
    MIDTRANS_SANDBOX_APP_ORIGIN,
    MIDTRANS_SANDBOX_API_ORIGIN,
    ...(apiOrigin ? [apiOrigin] : []),
  ];

  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' ${MIDTRANS_SANDBOX_APP_ORIGIN}`,
    `style-src 'self' 'unsafe-inline' ${MIDTRANS_SANDBOX_APP_ORIGIN}`,
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src ${connectSources.join(' ')}`,
    `frame-src 'self' ${MIDTRANS_SANDBOX_APP_ORIGIN}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export function buildSecurityHeaders(apiUrl?: string): SecurityHeaderEntry[] {
  return [
    {
      key: 'X-Content-Type-Options',
      value: 'nosniff',
    },
    {
      key: 'Referrer-Policy',
      value: 'strict-origin-when-cross-origin',
    },
    {
      key: 'X-Frame-Options',
      value: 'DENY',
    },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=()',
    },
    {
      key: 'Content-Security-Policy-Report-Only',
      value: buildContentSecurityPolicy(apiUrl),
    },
  ];
}
