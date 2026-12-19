import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  MIDTRANS_SNAP_SANDBOX_SCRIPT_URL,
  getMidtransClientKey,
  loadMidtransSnapScript,
  resetMidtransSnapLoaderForTests,
} from '@/features/payments/lib/midtrans-snap';
import {
  getNonPayableOrderCopy,
  resolvePostCallbackFeedback,
} from '@/features/payments/utils/payment-flow';

describe('Phase 4.6 Midtrans Snap Feedback & Non-Payable Copy', () => {
  it('mempertahankan arahan callback onSuccess saat status order bertransisi ke paid/processing/success/failed', () => {
    const pendingFeedback = resolvePostCallbackFeedback('success', {
      status: 'pending',
      payment_status: 'pending',
      top_up_status: null,
      failure_message: null,
    });
    assert.match(pendingFeedback.title, /Menunggu Konfirmasi Server/i);

    const paidFeedback = resolvePostCallbackFeedback('success', {
      status: 'paid',
      payment_status: 'paid',
      top_up_status: 'pending',
      failure_message: null,
    });
    assert.match(paidFeedback.title, /Pembayaran Berhasil/i);
    assert.match(paidFeedback.title, /Menunggu Proses Top-Up/i);
    assert.equal(paidFeedback.variant, 'info');

    const successFeedback = resolvePostCallbackFeedback('success', {
      status: 'success',
      payment_status: 'paid',
      top_up_status: 'success',
      failure_message: null,
    });
    assert.equal(successFeedback.variant, 'success');

    const paidFailedFeedback = resolvePostCallbackFeedback('success', {
      status: 'failed',
      payment_status: 'paid',
      top_up_status: 'failed',
      failure_message: 'Pembayaran diterima, pengiriman gagal.',
    });
    assert.equal(paidFailedFeedback.variant, 'error');
    assert.match(paidFailedFeedback.title, /Pengiriman Top-Up Gagal/i);
  });

  it('menjelaskan onPending, onError, onClose, serta kondisi non-payable paid+failed secara akurat', () => {
    assert.equal(resolvePostCallbackFeedback('pending', undefined).variant, 'warning');
    assert.equal(resolvePostCallbackFeedback('error', undefined).variant, 'error');
    assert.equal(resolvePostCallbackFeedback('close', undefined).variant, 'warning');

    const paidFailedCopy = getNonPayableOrderCopy({
      status: 'failed',
      payment_status: 'paid',
      top_up_status: 'failed',
      failure_message:
        'Pembayaran Anda telah diterima, namun pengiriman item top-up gagal.',
    });
    assert.ok(paidFailedCopy !== null);
    assert.match(paidFailedCopy.title, /Pembayaran Diterima/i);
    assert.match(paidFailedCopy.title, /Top-Up Gagal/i);
  });

  it('menangani refund after success dan late settlement secara konsisten pada non-payable copy & callback', () => {
    const refundedOrder = {
      status: 'success' as const,
      payment_status: 'refunded' as const,
      top_up_status: 'success' as const,
      failure_message: null,
    };

    const refundedCopy = getNonPayableOrderCopy(refundedOrder);
    assert.ok(refundedCopy !== null);
    assert.equal(refundedCopy.variant, 'warning');
    assert.match(refundedCopy.title, /Refund/i);
    assert.doesNotMatch(refundedCopy.description, /\blunas\b/i);

    const refundedCallback = resolvePostCallbackFeedback('success', refundedOrder);
    assert.equal(refundedCallback.variant, 'warning');
    assert.doesNotMatch(refundedCallback.message, /\blunas\b/i);

    const lateSettlementOrder = {
      status: 'expired' as const,
      payment_status: 'paid' as const,
      top_up_status: null,
      failure_message: 'Pesanan telah kedaluwarsa karena melewati batas waktu pembayaran.',
    };

    const lateCopy = getNonPayableOrderCopy(lateSettlementOrder);
    assert.ok(lateCopy !== null);
    assert.equal(lateCopy.variant, 'warning');
    assert.match(lateCopy.title, /Pembayaran Diterima/i);
    assert.match(lateCopy.description, /rekonsiliasi manual/i);
    assert.match(lateCopy.description, /Jangan melakukan pembayaran ulang/i);

    const lateCallback = resolvePostCallbackFeedback('success', lateSettlementOrder);
    assert.equal(lateCallback.variant, 'warning');
    assert.match(lateCallback.title, /Pembayaran Diterima/i);
  });
});

interface FakeScriptElement {
  src: string;
  async: boolean;
  attributes: Record<string, string>;
  listeners: Record<string, Array<() => void>>;
  parentNode: { removeChild: (node: FakeScriptElement) => void } | null;
  setAttribute: (name: string, value: string) => void;
  getAttribute: (name: string) => string | null;
  addEventListener: (type: string, cb: () => void) => void;
  removeEventListener: (type: string, cb: () => void) => void;
  dispatch: (type: 'load' | 'error') => void;
}

function createFakeDom() {
  const headChildren: FakeScriptElement[] = [];

  const createScript = (): FakeScriptElement => {
    const node: FakeScriptElement = {
      src: '',
      async: false,
      attributes: {},
      listeners: { load: [], error: [] },
      parentNode: {
        removeChild: (target) => {
          const idx = headChildren.indexOf(target);
          if (idx >= 0) {
            headChildren.splice(idx, 1);
          }
        },
      },
      setAttribute: (name, value) => {
        node.attributes[name] = value;
      },
      getAttribute: (name) => node.attributes[name] ?? null,
      addEventListener: (type, cb) => {
        if (!node.listeners[type]) {
          node.listeners[type] = [];
        }
        node.listeners[type].push(cb);
      },
      removeEventListener: (type, cb) => {
        node.listeners[type] = (node.listeners[type] ?? []).filter(
          (fn) => fn !== cb
        );
      },
      dispatch: (type) => {
        for (const fn of [...(node.listeners[type] ?? [])]) {
          fn();
        }
      },
    };
    return node;
  };

  const fakeDocument: {
    createElement: (tagName: string) => FakeScriptElement;
    querySelector: (selector: string) => FakeScriptElement | null;
    head: {
      appendChild: (node: FakeScriptElement) => FakeScriptElement;
    };
  } = {
    createElement: () => createScript(),
    querySelector: () => headChildren[0] ?? null,
    head: {
      appendChild: (node: FakeScriptElement) => {
        headChildren.push(node);
        return node;
      },
    },
  };

  const fakeWindow = {
    snap: undefined as { pay: () => void } | undefined,
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
  };

  return { headChildren, fakeDocument, fakeWindow };
}

describe('Phase 4.6 Midtrans Snap Script Loader', () => {
  it('menghindari script injection ganda dan membersihkan script gagal sebelum retry', async () => {
    const globalRef = globalThis as unknown as {
      window?: unknown;
      document?: unknown;
    };
    const originalWindow = globalRef.window;
    const originalDocument = globalRef.document;

    try {
      resetMidtransSnapLoaderForTests();
      const { headChildren, fakeDocument, fakeWindow } = createFakeDom();
      globalRef.window = fakeWindow;
      globalRef.document = fakeDocument;

      // Two concurrent calls must share one script tag
      const p1 = loadMidtransSnapScript('SB-Mid-client-test-123');
      const p2 = loadMidtransSnapScript('SB-Mid-client-test-123');
      assert.equal(headChildren.length, 1);

      // Simulate script failure on first attempt
      headChildren[0].dispatch('error');
      await assert.rejects(p1, /Gagal memuat layanan pembayaran/i);
      await assert.rejects(p2, /Gagal memuat layanan pembayaran/i);
      assert.equal(headChildren.length, 0);

      // Simulate a stale failed script left in DOM; retry must replace it and succeed
      const staleScript = fakeDocument.createElement('script');
      staleScript.setAttribute('data-midtrans-snap', 'sandbox');
      staleScript.setAttribute('data-snap-state', 'error');
      fakeDocument.head.appendChild(staleScript);

      const p3 = loadMidtransSnapScript('SB-Mid-client-test-123');
      assert.equal(headChildren.length, 1);
      assert.notEqual(headChildren[0], staleScript);

      fakeWindow.snap = { pay: () => undefined };
      headChildren[0].dispatch('load');
      const snap = await p3;
      assert.equal(typeof snap.pay, 'function');
    } finally {
      resetMidtransSnapLoaderForTests();
      globalRef.window = originalWindow;
      globalRef.document = originalDocument;
    }
  });

  it('menerima Client Key Sandbox format lama (SB-Mid-client-) maupun terbaru (Mid-client-) pada URL Sandbox dan menolak Server Key, format acak, serta key kosong', async () => {
    const globalRef = globalThis as unknown as {
      window?: unknown;
      document?: unknown;
    };
    const originalWindow = globalRef.window;
    const originalDocument = globalRef.document;
    const originalClientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;

    try {
      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY = 'SB-Mid-client-valid-demo';
      assert.equal(getMidtransClientKey(), 'SB-Mid-client-valid-demo');

      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY = 'Mid-client-new-sandbox-demo';
      assert.equal(getMidtransClientKey(), 'Mid-client-new-sandbox-demo');

      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY = 'SB-Mid-server-secret';
      assert.equal(getMidtransClientKey(), null);

      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY = 'Mid-server-secret';
      assert.equal(getMidtransClientKey(), null);

      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY = 'your_midtrans_sandbox_client_key';
      assert.equal(getMidtransClientKey(), null);

      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY = '   ';
      assert.equal(getMidtransClientKey(), null);

      resetMidtransSnapLoaderForTests();
      const { headChildren, fakeDocument, fakeWindow } = createFakeDom();
      globalRef.window = fakeWindow;
      globalRef.document = fakeDocument;

      await assert.rejects(
        loadMidtransSnapScript('SB-Mid-server-secret'),
        /Midtrans Sandbox/i
      );
      await assert.rejects(
        loadMidtransSnapScript('Mid-server-secret'),
        /Midtrans Sandbox/i
      );
      await assert.rejects(
        loadMidtransSnapScript('your_midtrans_sandbox_client_key'),
        /Format Client Key Midtrans tidak valid/i
      );
      await assert.rejects(loadMidtransSnapScript('   '), /belum tersedia/i);
      assert.equal(headChildren.length, 0);

      const pValid = loadMidtransSnapScript('Mid-client-new-sandbox-demo');
      assert.equal(headChildren.length, 1);
      assert.equal(headChildren[0].src, MIDTRANS_SNAP_SANDBOX_SCRIPT_URL);
      assert.equal(
        MIDTRANS_SNAP_SANDBOX_SCRIPT_URL,
        'https://app.sandbox.midtrans.com/snap/snap.js'
      );

      fakeWindow.snap = { pay: () => undefined };
      headChildren[0].dispatch('load');
      await pValid;
    } finally {
      resetMidtransSnapLoaderForTests();
      globalRef.window = originalWindow;
      globalRef.document = originalDocument;
      if (originalClientKey === undefined) {
        delete process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
      } else {
        process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY = originalClientKey;
      }
    }
  });
});
