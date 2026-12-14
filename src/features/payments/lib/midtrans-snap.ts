export const MIDTRANS_SNAP_SANDBOX_SCRIPT_URL =
  'https://app.sandbox.midtrans.com/snap/snap.js';

const SNAP_SCRIPT_SELECTOR = 'script[data-midtrans-snap="sandbox"]';
const SNAP_LOAD_TIMEOUT_MS = 15_000;

export interface MidtransSnapResult {
  status_code?: string;
  status_message?: string;
  transaction_id?: string;
  order_id?: string;
  gross_amount?: string;
  payment_type?: string;
  transaction_status?: string;
  fraud_status?: string;
}

export interface MidtransSnapCallbacks {
  onSuccess?: (result: MidtransSnapResult) => void;
  onPending?: (result: MidtransSnapResult) => void;
  onError?: (result: MidtransSnapResult) => void;
  onClose?: () => void;
}

export interface MidtransSnap {
  pay: (snapToken: string, callbacks?: MidtransSnapCallbacks) => void;
}

declare global {
  interface Window {
    snap?: MidtransSnap;
  }
}

let snapScriptPromise: Promise<MidtransSnap> | null = null;

export function resetMidtransSnapLoaderForTests(): void {
  snapScriptPromise = null;
}

export function validateSandboxClientKey(
  rawKey: string | undefined
): { valid: true; key: string } | { valid: false; reason: string } {
  const normalizedKey = rawKey?.trim() ?? '';
  if (!normalizedKey) {
    return {
      valid: false,
      reason: 'Konfigurasi Client Key Midtrans Sandbox belum tersedia.',
    };
  }

  // Never accept a Midtrans Server Key on the client side.
  if (normalizedKey.includes('Mid-server-')) {
    return {
      valid: false,
      reason:
        'Server Key Midtrans tidak boleh digunakan di frontend. Aplikasi ini hanya mendukung Midtrans Sandbox.',
    };
  }

  if (normalizedKey.startsWith('Mid-client-')) {
    return {
      valid: false,
      reason:
        'Client Key Midtrans Production tidak diizinkan. Aplikasi ini hanya mendukung Midtrans Sandbox.',
    };
  }

  if (!normalizedKey.startsWith('SB-Mid-client-')) {
    return {
      valid: false,
      reason:
        'Format Client Key Midtrans Sandbox tidak valid. Aplikasi ini hanya mendukung Midtrans Sandbox.',
    };
  }

  return {
    valid: true,
    key: normalizedKey,
  };
}

export function getMidtransClientKey(): string | null {
  const validation = validateSandboxClientKey(
    process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
  );

  return validation.valid ? validation.key : null;
}

export function loadMidtransSnapScript(
  clientKey: string,
  timeoutMs = SNAP_LOAD_TIMEOUT_MS
): Promise<MidtransSnap> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(
      new Error('Midtrans Snap hanya dapat dijalankan di browser.')
    );
  }

  const validation = validateSandboxClientKey(clientKey);
  if (!validation.valid) {
    return Promise.reject(new Error(validation.reason));
  }
  const normalizedKey = validation.key;

  if (window.snap && typeof window.snap.pay === 'function') {
    return Promise.resolve(window.snap);
  }

  if (snapScriptPromise) {
    return snapScriptPromise;
  }

  snapScriptPromise = new Promise<MidtransSnap>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `${SNAP_SCRIPT_SELECTOR}, script[src="${MIDTRANS_SNAP_SANDBOX_SCRIPT_URL}"]`
    );

    const canReuseExisting =
      existingScript !== null &&
      existingScript.getAttribute('data-snap-state') === 'loading';

    if (existingScript && !canReuseExisting && existingScript.parentNode) {
      existingScript.parentNode.removeChild(existingScript);
    }

    const script = canReuseExisting
      ? existingScript
      : document.createElement('script');
    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
    };

    const fail = (message: string, removeTag: boolean) => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      script.setAttribute('data-snap-state', 'error');
      snapScriptPromise = null;
      if (removeTag && script.parentNode) {
        script.parentNode.removeChild(script);
      }
      reject(new Error(message));
    };

    const handleLoad = () => {
      if (settled) {
        return;
      }
      if (window.snap && typeof window.snap.pay === 'function') {
        settled = true;
        cleanup();
        script.setAttribute('data-snap-state', 'loaded');
        resolve(window.snap);
        return;
      }
      fail(
        'Script Midtrans Snap termuat, tetapi objek pembayaran belum siap.',
        true
      );
    };

    const handleError = () => {
      fail(
        'Gagal memuat layanan pembayaran Midtrans Sandbox. Periksa koneksi internet Anda dan coba lagi.',
        true
      );
    };

    const timeoutId = window.setTimeout(() => {
      fail(
        'Waktu pemuatan layanan pembayaran Midtrans Sandbox habis. Silakan coba lagi.',
        true
      );
    }, timeoutMs);

    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);

    if (!canReuseExisting) {
      script.src = MIDTRANS_SNAP_SANDBOX_SCRIPT_URL;
      script.async = true;
      script.setAttribute('data-client-key', normalizedKey);
      script.setAttribute('data-midtrans-snap', 'sandbox');
      script.setAttribute('data-snap-state', 'loading');
      document.head.appendChild(script);
    }
  });

  return snapScriptPromise;
}
