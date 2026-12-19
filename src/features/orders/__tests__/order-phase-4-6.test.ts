import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { orderService } from '@/features/orders/services/order.service';
import {
  buildOrderDetailUrl,
  buildPostOrderPaymentUrl,
} from '@/features/orders/utils/checkout-navigation';
import { createCheckoutSchema } from '@/features/orders/validations/order.schema';
import api, { ApiError } from '@/lib/axios';
import { getGameAccountFieldGuidance } from '@/features/orders/utils/game-account-guidance';
import {
  buildOrderTimelineSteps,
  getOrderFailureNotice,
  getPaymentStatusMeta,
  getTopUpStatusMeta,
  isLateSettlementRequiresReview,
  isPaidButFulfillmentFailed,
  isRefundedAfterSuccess,
  isSimulatedTopUp,
} from '@/features/orders/utils/order-display';
import {
  ORDER_POLL_INTERVAL_MS,
  ORDER_POLL_MAX_DURATION_MS,
  getNextOrderPollInterval,
  isTransitionalOrder,
} from '@/features/orders/utils/order-polling';
import { getSafeRedirectPath } from '@/lib/form-errors';
import type { Order } from '@/types';

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 14,
    order_number: 'ORD-20261212-HMYNOU',
    product_name: '172 Diamonds',
    price: '38000.00',
    game_account_id: '123456789',
    game_server_id: '2001',
    status: 'pending',
    payment_status: null,
    top_up_status: null,
    failure_message: null,
    created_at: '2026-12-12T10:00:00Z',
    ...overrides,
  };
}

describe('Phase 4.6 Order Display & Status Separation', () => {
  it('memisahkan status payment paid dan top-up failed dengan pesan aman tanpa meminta bayar ulang', () => {
    const order = makeOrder({
      status: 'failed',
      payment_status: 'paid',
      top_up_status: 'failed',
      failure_message:
        'Pembayaran Anda telah diterima, namun pengiriman item top-up gagal diproses oleh provider.',
    });

    const paymentMeta = getPaymentStatusMeta(order);
    const topUpMeta = getTopUpStatusMeta(order);
    const notice = getOrderFailureNotice(order);

    assert.equal(paymentMeta.label, 'Lunas');
    assert.equal(paymentMeta.badgeVariant, 'success');
    assert.equal(topUpMeta.label, 'Top-Up Gagal');
    assert.equal(topUpMeta.badgeVariant, 'error');
    assert.equal(isPaidButFulfillmentFailed(order), true);
    assert.ok(notice !== null);
    assert.equal(notice.variant, 'error');
    assert.match(notice.title, /Pembayaran Diterima/i);
    assert.match(notice.title, /Top-Up Gagal/i);
  });

  it('tidak pernah menganggap payment paid sebagai top-up berhasil saat fulfillment masih pending/processing', () => {
    const order = makeOrder({
      status: 'processing',
      payment_status: 'paid',
      top_up_status: 'in_flight',
    });

    const paymentMeta = getPaymentStatusMeta(order);
    const topUpMeta = getTopUpStatusMeta(order);

    assert.equal(paymentMeta.label, 'Lunas');
    assert.equal(topUpMeta.label, 'Mengirim Item');
    assert.notEqual(topUpMeta.badgeVariant, 'success');
  });
});

describe('Phase 4.6 Smart Order Polling Policy', () => {
  it('mengaktifkan polling 3 detik untuk status transisional dan berhenti pada status terminal', () => {
    const startedAt = 1_000_000;

    for (const status of ['paid', 'processing'] as const) {
      const order = makeOrder({ status, payment_status: 'paid' });
      assert.equal(isTransitionalOrder(order), true);
      assert.equal(
        getNextOrderPollInterval({
          order,
          enabled: true,
          startedAt,
          now: startedAt + 5_000,
        }),
        ORDER_POLL_INTERVAL_MS
      );
    }

    for (const terminalStatus of ['success', 'failed', 'expired'] as const) {
      const order = makeOrder({
        status: terminalStatus,
        payment_status: terminalStatus === 'expired' ? 'expired' : 'paid',
        top_up_status: terminalStatus === 'success' ? 'success' : 'failed',
      });
      assert.equal(isTransitionalOrder(order, { includePendingPayment: true, forcePendingOrderPoll: true }), false);
      assert.equal(
        getNextOrderPollInterval({
          order,
          enabled: true,
          startedAt,
          now: startedAt + 5_000,
          includePendingPayment: true,
          forcePendingOrderPoll: true,
        }),
        false
      );
    }
  });

  it('menghentikan polling secara otomatis setelah melewati batas waktu maksimal 2 menit', () => {
    const startedAt = 1_000_000;
    const processingOrder = makeOrder({
      status: 'processing',
      payment_status: 'paid',
      top_up_status: 'reconciling',
    });

    assert.equal(
      getNextOrderPollInterval({
        order: processingOrder,
        enabled: true,
        startedAt,
        now: startedAt + ORDER_POLL_MAX_DURATION_MS - 1,
      }),
      ORDER_POLL_INTERVAL_MS
    );

    assert.equal(
      getNextOrderPollInterval({
        order: processingOrder,
        enabled: true,
        startedAt,
        now: startedAt + ORDER_POLL_MAX_DURATION_MS,
      }),
      false
    );
  });
});

describe('Phase 4.6 Checkout Redirect & Safe Auth Redirect', () => {
  it('mengarahkan checkout sukses ke /payment/[orderId] sambil mempertahankan slug game secara aman', () => {
    assert.equal(
      buildPostOrderPaymentUrl(14, 'mobile-legends'),
      '/payment/14?game=mobile-legends'
    );
    assert.equal(buildPostOrderPaymentUrl(14), '/payment/14');
    assert.equal(
      buildOrderDetailUrl(14, 'mobile-legends'),
      '/orders/14?game=mobile-legends'
    );
  });

  it('tetap menjaga safe redirect untuk alur autentikasi checkout dan payment', () => {
    assert.equal(
      getSafeRedirectPath('/payment/14?game=mobile-legends', '/orders'),
      '/payment/14?game=mobile-legends'
    );
    assert.equal(
      getSafeRedirectPath('/checkout?game=mobile-legends&product=5', '/'),
      '/checkout?game=mobile-legends&product=5'
    );
    assert.equal(getSafeRedirectPath('https://evil.com/phish', '/orders'), '/orders');
    assert.equal(getSafeRedirectPath('//evil.com', '/orders'), '/orders');
    assert.equal(getSafeRedirectPath('/login', '/orders'), '/orders');
  });
});

describe('Phase 5.2.3 Payment Edge-Case UX (Refund After Success & Late Settlement)', () => {
  it('Skenario A (success + paid + success): menampilkan pembayaran lunas dan top-up berhasil tanpa notice', () => {
    const order = makeOrder({
      status: 'success',
      payment_status: 'paid',
      top_up_status: 'success',
    });

    const paymentMeta = getPaymentStatusMeta(order);
    const topUpMeta = getTopUpStatusMeta(order);
    const steps = buildOrderTimelineSteps(order);

    assert.equal(paymentMeta.label, 'Lunas');
    assert.equal(paymentMeta.badgeVariant, 'success');
    assert.equal(topUpMeta.label, 'Top-Up Berhasil');
    assert.equal(topUpMeta.badgeVariant, 'success');
    assert.equal(getOrderFailureNotice(order), null);
    assert.deepEqual(
      steps.map((step) => [step.key, step.state, step.statusText]),
      [
        ['created', 'completed', 'Selesai'],
        ['payment', 'completed', 'Lunas'],
        ['fulfillment', 'completed', 'Selesai'],
        ['success', 'completed', 'Berhasil'],
      ]
    );
  });

  it('Skenario B (success + refunded + success): timeline tidak menampilkan Lunas dan mempertahankan riwayat top-up berhasil', () => {
    const order = makeOrder({
      status: 'success',
      payment_status: 'refunded',
      top_up_status: 'success',
    });

    const paymentMeta = getPaymentStatusMeta(order);
    const topUpMeta = getTopUpStatusMeta(order);
    const notice = getOrderFailureNotice(order);
    const steps = buildOrderTimelineSteps(order);

    assert.equal(isRefundedAfterSuccess(order), true);
    assert.equal(paymentMeta.label, 'Dana Dikembalikan');
    assert.equal(paymentMeta.badgeVariant, 'warning');
    assert.doesNotMatch(paymentMeta.description, /\blunas\b/i);
    assert.equal(topUpMeta.label, 'Top-Up Berhasil');
    assert.equal(topUpMeta.badgeVariant, 'success');

    assert.ok(notice !== null);
    assert.equal(notice.variant, 'warning');
    assert.match(notice.title, /refund/i);
    assert.doesNotMatch(notice.message, /\b(lunas|otomatis dibatalkan)\b/i);

    const paymentStep = steps.find((step) => step.key === 'payment');
    const fulfillmentStep = steps.find((step) => step.key === 'fulfillment');
    const successStep = steps.find((step) => step.key === 'success');

    assert.ok(paymentStep && fulfillmentStep && successStep);
    assert.equal(paymentStep.state, 'warning');
    assert.doesNotMatch(paymentStep.statusText, /\blunas\b/i);
    assert.match(paymentStep.statusText, /Dana Dikembalikan/i);
    assert.equal(fulfillmentStep.state, 'completed');
    assert.equal(successStep.state, 'completed');
  });

  it('Skenario C (expired + paid + null): menampilkan pembayaran diterima dan top-up perlu rekonsiliasi manual', () => {
    const order = makeOrder({
      status: 'expired',
      payment_status: 'paid',
      top_up_status: null,
      failure_message: 'Pesanan telah kedaluwarsa karena melewati batas waktu pembayaran.',
    });

    const paymentMeta = getPaymentStatusMeta(order);
    const topUpMeta = getTopUpStatusMeta(order);
    const notice = getOrderFailureNotice(order);
    const steps = buildOrderTimelineSteps(order);

    assert.equal(isLateSettlementRequiresReview(order), true);
    assert.equal(paymentMeta.label, 'Lunas');
    assert.equal(paymentMeta.badgeVariant, 'success');
    assert.equal(topUpMeta.label, 'Perlu Rekonsiliasi');
    assert.equal(topUpMeta.badgeVariant, 'warning');
    assert.doesNotMatch(topUpMeta.description, /pembayaran belum/i);

    assert.ok(notice !== null);
    assert.equal(notice.variant, 'warning');
    assert.match(notice.title, /Pembayaran Diterima/i);
    assert.match(notice.message, /rekonsiliasi manual/i);
    assert.match(notice.message, /Jangan melakukan pembayaran ulang/i);
    assert.doesNotMatch(notice.message, /buat pesanan baru/i);

    const paymentStep = steps.find((step) => step.key === 'payment');
    const fulfillmentStep = steps.find((step) => step.key === 'fulfillment');
    assert.ok(paymentStep && fulfillmentStep);
    assert.equal(paymentStep.state, 'completed');
    assert.match(paymentStep.statusText, /Diterima/i);
    assert.equal(fulfillmentStep.state, 'warning');
    assert.notEqual(fulfillmentStep.statusText, 'Menunggu pembayaran');
    assert.match(fulfillmentStep.statusText, /rekonsiliasi manual/i);
  });

  it('Skenario D (pending + pending + null) dan Skenario E (failed + paid + failed): konsisten pada timeline & notice', () => {
    const pendingOrder = makeOrder({
      status: 'pending',
      payment_status: 'pending',
      top_up_status: null,
    });
    assert.equal(getOrderFailureNotice(pendingOrder), null);
    assert.deepEqual(
      buildOrderTimelineSteps(pendingOrder).map((step) => [step.key, step.state]),
      [
        ['created', 'completed'],
        ['payment', 'current'],
        ['fulfillment', 'waiting'],
        ['success', 'waiting'],
      ]
    );

    const failedFulfillmentOrder = makeOrder({
      status: 'failed',
      payment_status: 'paid',
      top_up_status: 'failed',
    });
    const failedNotice = getOrderFailureNotice(failedFulfillmentOrder);
    assert.ok(failedNotice !== null);
    assert.doesNotMatch(failedNotice.message, /pembayaran gagal|belum dibayar/i);
    assert.deepEqual(
      buildOrderTimelineSteps(failedFulfillmentOrder).map((step) => [step.key, step.state]),
      [
        ['created', 'completed'],
        ['payment', 'completed'],
        ['fulfillment', 'failed'],
        ['success', 'waiting'],
      ]
    );
  });

  it('menyaring pesan internal backend pada failure_message sebelum ditampilkan', () => {
    const order = makeOrder({
      status: 'failed',
      payment_status: 'failed',
      failure_message: 'SQLSTATE[42703]: Undefined column at /var/www/app/Service.php',
    });

    const notice = getOrderFailureNotice(order);
    assert.ok(notice !== null);
    assert.doesNotMatch(notice.message, /SQLSTATE|\/var\/www/i);
  });
});

describe('Phase 5.2.9 Game Account Field Guidance', () => {
  it('menyediakan helper kontekstual untuk seluruh 20 slug katalog dan fallback netral untuk slug tak dikenal', () => {
    const ml = getGameAccountFieldGuidance('mobile-legends', true);
    assert.equal(ml.accountLabel, 'User ID');
    assert.equal(ml.serverLabel, 'Zone ID / Server ID');

    const valorant = getGameAccountFieldGuidance('valorant', false);
    assert.equal(valorant.accountLabel, 'Riot ID');
    assert.match(valorant.helperText, /Riot ID/i);

    const genshin = getGameAccountFieldGuidance('genshin-impact', true);
    assert.equal(genshin.accountLabel, 'UID');
    assert.equal(genshin.serverLabel, 'Server Region');

    const coc = getGameAccountFieldGuidance('clash-of-clans', false);
    assert.equal(coc.accountLabel, 'Player Tag');

    const custom = getGameAccountFieldGuidance('unknown-game', false);
    assert.equal(custom.accountLabel, 'User ID Game');
    assert.equal(custom.helperText, 'Masukkan ID akun yang digunakan untuk menerima top-up.');

    const allKnownSlugs = [
      'mobile-legends',
      'free-fire',
      'pubg-mobile',
      'call-of-duty-mobile',
      'honor-of-kings',
      'arena-of-valor',
      'wild-rift',
      'genshin-impact',
      'honkai-star-rail',
      'zenless-zone-zero',
      'wuthering-waves',
      'ragnarok-m',
      'roblox',
      'valorant',
      'steam-wallet',
      'minecraft',
      'clash-of-clans',
      'clash-royale',
      'brawl-stars',
      'sausage-man',
    ];

    for (const slug of allKnownSlugs) {
      const guidance = getGameAccountFieldGuidance(slug, false);
      assert.ok(guidance.accountLabel.length > 0);
      assert.ok(guidance.accountPlaceholder.length > 0);
      assert.ok(guidance.helperText.length > 0);
      assert.doesNotMatch(guidance.helperText, /otomatis|terverifikasi/i);
    }
  });
});

describe('Phase 5.4B Checkout Schema, OrderService, & Order Game Metadata', () => {
  it('createCheckoutSchema memvalidasi user ID kosong/whitespace dan server ID kondisional dengan label dinamis', () => {
    const schemaWithServer = createCheckoutSchema(true, {
      accountLabel: 'User ID',
      serverLabel: 'Zone ID / Server ID',
    });

    const emptyAccount = schemaWithServer.safeParse({
      game_account_id: '',
      game_server_id: '2001',
    });
    assert.equal(emptyAccount.success, false);
    if (!emptyAccount.success) {
      assert.equal(
        emptyAccount.error.issues[0]?.message,
        'User ID wajib diisi'
      );
    }

    const whitespaceAccount = schemaWithServer.safeParse({
      game_account_id: '   ',
      game_server_id: '2001',
    });
    assert.equal(whitespaceAccount.success, false);

    const missingServer = schemaWithServer.safeParse({
      game_account_id: '123456789',
      game_server_id: '   ',
    });
    assert.equal(missingServer.success, false);
    if (!missingServer.success) {
      assert.equal(
        missingServer.error.issues[0]?.message,
        'Zone ID / Server ID wajib diisi untuk game ini'
      );
    }

    const validWithServer = schemaWithServer.safeParse({
      game_account_id: ' 123456789 ',
      game_server_id: ' 2001 ',
    });
    assert.equal(validWithServer.success, true);
    if (validWithServer.success) {
      assert.equal(validWithServer.data.game_account_id, '123456789');
      assert.equal(validWithServer.data.game_server_id, '2001');
    }

    const schemaWithoutServer = createCheckoutSchema(false, {
      accountLabel: 'Player Tag',
    });
    const validWithoutServer = schemaWithoutServer.safeParse({
      game_account_id: '#2PP',
    });
    assert.equal(validWithoutServer.success, true);
  });

  it('orderService.validateAccount dan createOrder melakukan trim payload, menghilangkan server ID kosong, dan meneruskan error 422', async () => {
    const originalAdapter = api.defaults.adapter;
    const originalBaseUrl = api.defaults.baseURL;
    const capturedRequests: Array<{ method?: string; url?: string; data?: unknown }> = [];

    const stubAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      const parsedBody =
        typeof config.data === 'string' ? JSON.parse(config.data) : config.data;

      capturedRequests.push({
        method: config.method,
        url: config.url,
        data: parsedBody,
      });

      if (config.url === '/orders' && parsedBody?.product_id === 999) {
        throw new ApiError({
          status: 422,
          code: 'VALIDATION_ERROR',
          message: 'Produk tidak tersedia atau nonaktif.',
          errors: {
            product_id: ['Produk tidak tersedia atau nonaktif.'],
          },
        });
      }

      return {
        data:
          config.url === '/orders'
            ? {
                data: makeOrder({
                  id: 21,
                  game_name: 'Mobile Legends',
                  game_slug: 'mobile-legends',
                }),
                message: 'Order berhasil dibuat.',
              }
            : {
                data: { valid: true, username: 'Player_6789' },
              },
        status: config.url === '/orders' ? 201 : 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    api.defaults.baseURL = 'http://127.0.0.1:8000/api';
    api.defaults.adapter = stubAdapter;

    try {
      await assert.rejects(
        () => orderService.validateAccount(0, { game_account_id: '123' }),
        (err: unknown) => err instanceof ApiError && err.code === 'VALIDATION_ERROR'
      );

      await assert.rejects(
        () => orderService.createOrder({ product_id: 0, game_account_id: '123' }),
        (err: unknown) => err instanceof ApiError && err.code === 'VALIDATION_ERROR'
      );

      const validationRes = await orderService.validateAccount(1, {
        game_account_id: '  123456789  ',
        game_server_id: '   ',
      });
      assert.equal(validationRes.data.valid, true);

      const orderRes = await orderService.createOrder({
        game_id: 1,
        product_id: 10,
        game_account_id: ' 123456789 ',
        game_server_id: ' 2001 ',
      });
      assert.equal(orderRes.data.game_name, 'Mobile Legends');
      assert.equal(orderRes.data.game_slug, 'mobile-legends');
      assert.equal(
        buildOrderDetailUrl(orderRes.data.id, orderRes.data.game_slug ?? undefined),
        '/orders/21?game=mobile-legends'
      );

      await assert.rejects(
        () =>
          orderService.createOrder({
            game_id: 1,
            product_id: 999,
            game_account_id: '123456789',
          }),
        (err: unknown) =>
          err instanceof ApiError &&
          err.status === 422 &&
          err.errors?.product_id?.[0] === 'Produk tidak tersedia atau nonaktif.'
      );

      assert.deepEqual(capturedRequests, [
        {
          method: 'post',
          url: '/games/1/validate-account',
          data: { game_account_id: '123456789' },
        },
        {
          method: 'post',
          url: '/orders',
          data: {
            product_id: 10,
            game_account_id: '123456789',
            game_id: 1,
            game_server_id: '2001',
          },
        },
        {
          method: 'post',
          url: '/orders',
          data: {
            product_id: 999,
            game_account_id: '123456789',
            game_id: 1,
          },
        },
      ]);
    } finally {
      api.defaults.adapter = originalAdapter;
      api.defaults.baseURL = originalBaseUrl;
    }
  });
});

describe('Phase 9.4.4D.3.8.1 Demo Simulation Transparency', () => {
  it('isSimulatedTopUp hanya true jika is_simulated === true secara ketat', () => {
    assert.equal(isSimulatedTopUp({ is_simulated: true }), true);
    assert.equal(isSimulatedTopUp({ is_simulated: false }), false);
    assert.equal(isSimulatedTopUp({ is_simulated: undefined }), false);
    assert.equal(isSimulatedTopUp({}), false);
    assert.equal(isSimulatedTopUp(null), false);
    assert.equal(isSimulatedTopUp(undefined), false);
    assert.equal(
      isSimulatedTopUp({ environment: 'demo' } as unknown as { is_simulated?: boolean }),
      false
    );
    assert.equal(
      isSimulatedTopUp({ is_simulated: 'true' } as unknown as { is_simulated?: boolean }),
      false
    );
  });

  it('getTopUpStatusMeta menampilkan deskripsi simulasi tanpa klaim pengiriman nyata maupun PIN/SN', () => {
    const simulatedSuccess = makeOrder({
      status: 'success',
      payment_status: 'paid',
      top_up_status: 'success',
      is_simulated: true,
      environment: 'demo',
      game_slug: 'steam-wallet',
      product_name: 'Steam Wallet Rp12.000',
    });

    const successMeta = getTopUpStatusMeta(simulatedSuccess);
    assert.equal(successMeta.label, 'Top-Up Berhasil');
    assert.match(successMeta.description, /simulasi top-up demo/i);
    assert.match(successMeta.description, /Tidak ada pengiriman produk/i);
    assert.doesNotMatch(successMeta.description, /PIN|SN/i);

    const simulatedPending = getTopUpStatusMeta(
      makeOrder({
        status: 'processing',
        payment_status: 'paid',
        top_up_status: 'reconciling',
        is_simulated: true,
      })
    );
    assert.match(simulatedPending.description, /simulasi top-up demo/i);
    assert.doesNotMatch(simulatedPending.description, /telah berhasil dikirim/i);

    const simulatedFailed = getTopUpStatusMeta(
      makeOrder({
        status: 'failed',
        payment_status: 'paid',
        top_up_status: 'failed',
        is_simulated: true,
      })
    );
    assert.match(simulatedFailed.description, /Simulasi top-up demo gagal/i);

    // Non-simulated Steam Wallet tidak boleh mengklaim PIN/SN
    const realSteam = getTopUpStatusMeta(
      makeOrder({
        status: 'success',
        payment_status: 'paid',
        top_up_status: 'success',
        is_simulated: false,
        game_slug: 'steam-wallet',
        product_name: 'Steam Wallet Rp12.000',
      })
    );
    assert.doesNotMatch(realSteam.description, /PIN|SN|kode voucher/i);

    // Transaksi historis tanpa is_simulated tetap kompatibel dan memisahkan Payment PAID vs Top-Up in_flight
    const historical = makeOrder({
      status: 'processing',
      payment_status: 'paid',
      top_up_status: 'in_flight',
    });
    assert.equal(isSimulatedTopUp(historical), false);
    assert.equal(getPaymentStatusMeta(historical).label, 'Lunas');
    assert.equal(getTopUpStatusMeta(historical).label, 'Mengirim Item');
  });
});
