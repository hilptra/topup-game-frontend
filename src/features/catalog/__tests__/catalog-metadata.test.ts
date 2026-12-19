import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import {
  PUBLIC_CATALOG_GC_TIME_MS,
  PUBLIC_CATALOG_STALE_TIME_MS,
  fetchGameDetail,
} from '@/features/catalog/hooks/use-catalog';
import {
  buildGameDetailQueryParams,
  buildGamesQueryParams,
  buildProductQueryParams,
  catalogService,
} from '@/features/catalog/services/catalog.service';
import {
  getProductTypeLabel,
  hasActiveGameDetailFilters,
  hasActiveGamesFilters,
  isProductSortOption,
  isProductType,
} from '@/features/catalog/utils/catalog-filters';
import api from '@/lib/axios';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';

describe('Phase 5.2.13C Catalog Metadata Integration', () => {
  it('membangun query params game dan produk tanpa mengirim string kosong atau sort default', () => {
    assert.deepEqual(
      buildGamesQueryParams({
        q: '   ',
        platform: 'mobile',
        genre: '',
        tag: 'esports',
        page: 2,
        per_page: 0,
      }),
      {
        platform: 'mobile',
        tag: 'esports',
        page: 2,
      }
    );

    assert.deepEqual(
      buildGameDetailQueryParams({
        q: '  diamonds ',
        product_type: 'currency',
        sort: 'default',
      }),
      {
        q: 'diamonds',
        product_type: 'currency',
      }
    );

    assert.deepEqual(
      buildGameDetailQueryParams({
        sort: 'price_desc',
      }),
      {
        sort: 'price_desc',
      }
    );

    assert.deepEqual(
      buildProductQueryParams({
        game_id: 1,
        q: '',
        product_type: 'membership',
        sort: 'price_asc',
        per_page: 25,
      }),
      {
        game_id: 1,
        product_type: 'membership',
        sort: 'price_asc',
        per_page: 25,
      }
    );
  });

  it('memisahkan query key detail game terfilter dari query key checkout tanpa filter', () => {
    const checkoutKey = queryKeys.public.gameDetail('mobile-legends');
    const defaultNormalizedKey = queryKeys.public.gameDetail('mobile-legends', {
      q: '   ',
      sort: 'default',
    });
    const filteredKey = queryKeys.public.gameDetail('mobile-legends', {
      q: 'weekly',
      product_type: 'membership',
      sort: 'price_asc',
    });

    assert.deepEqual(defaultNormalizedKey, checkoutKey);
    assert.notDeepEqual(filteredKey, checkoutKey);

    const gamesDefaultKey = queryKeys.public.games();
    const gamesFilteredKey = queryKeys.public.games({
      platform: 'mobile',
      genre: 'moba',
      tag: 'esports',
    });

    assert.notDeepEqual(gamesDefaultKey, gamesFilteredKey);
    assert.equal(isPublicQueryKey(gamesFilteredKey), true);
    assert.equal(isPublicQueryKey(filteredKey), true);
    assert.equal(isPublicQueryKey(checkoutKey), true);
  });

  it('mengirim parameter filter yang bersih pada catalogService dan menjaga endpoint tanpa filter untuk checkout', async () => {
    const originalAdapter = api.defaults.adapter;
    const originalBaseUrl = api.defaults.baseURL;
    const capturedRequests: Array<{ url?: string; params?: unknown }> = [];

    const stubAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      capturedRequests.push({
        url: config.url,
        params: config.params,
      });

      return {
        data: { data: config.url === '/games' ? [] : { id: 1, slug: 'mobile-legends', products: [] } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    api.defaults.baseURL = 'http://127.0.0.1:8000/api';
    api.defaults.adapter = stubAdapter;

    try {
      await catalogService.getGames({
        q: 'mobile',
        platform: 'mobile',
        genre: 'moba',
        tag: '',
      });
      await catalogService.getGameBySlug('mobile-legends', {
        product_type: 'membership',
        sort: 'price_asc',
      });
      await catalogService.getGameBySlug('mobile-legends');

      assert.deepEqual(capturedRequests, [
        {
          url: '/games',
          params: { q: 'mobile', platform: 'mobile', genre: 'moba' },
        },
        {
          url: '/games/mobile-legends',
          params: { product_type: 'membership', sort: 'price_asc' },
        },
        {
          url: '/games/mobile-legends',
          params: undefined,
        },
      ]);
    } finally {
      api.defaults.adapter = originalAdapter;
      api.defaults.baseURL = originalBaseUrl;
    }
  });

  it('memvalidasi product_type, sort option, label, dan status filter aktif secara type-safe', () => {
    assert.equal(isProductType('currency'), true);
    assert.equal(isProductType('membership'), true);
    assert.equal(isProductType('wallet_balance'), true);
    assert.equal(isProductType('invalid_type'), false);

    assert.equal(isProductSortOption('default'), true);
    assert.equal(isProductSortOption('price_asc'), true);
    assert.equal(isProductSortOption('price_desc'), true);
    assert.equal(isProductSortOption('invalid'), false);

    assert.equal(getProductTypeLabel('currency'), 'In-Game Currency');
    assert.equal(getProductTypeLabel('membership'), 'Membership & Pass');
    assert.equal(getProductTypeLabel('wallet_balance'), 'Wallet Balance');
    assert.equal(getProductTypeLabel(undefined), null);

    assert.equal(hasActiveGamesFilters({ q: '  ', platform: '' }), false);
    assert.equal(hasActiveGamesFilters({ platform: 'mobile' }), true);
    assert.equal(hasActiveGameDetailFilters({ sort: 'default', q: '' }), false);
    assert.equal(hasActiveGameDetailFilters({ product_type: 'membership' }), true);
  });

  it('menggunakan cache 5 menit untuk katalog publik dan helper fetchGameDetail yang kompatibel dengan prefetch', async () => {
    assert.equal(PUBLIC_CATALOG_STALE_TIME_MS, 5 * 60_000);
    assert.equal(PUBLIC_CATALOG_GC_TIME_MS, 15 * 60_000);

    const originalAdapter = api.defaults.adapter;
    const originalBaseUrl = api.defaults.baseURL;
    const controller = new AbortController();
    let capturedUrl: string | undefined;
    let capturedSignal: unknown;

    api.defaults.baseURL = 'http://127.0.0.1:8000/api';
    api.defaults.adapter = (async (config: InternalAxiosRequestConfig) => {
      capturedUrl = config.url;
      capturedSignal = config.signal;

      return {
        data: {
          data: {
            id: 2,
            name: 'Mobile Legends',
            slug: 'mobile-legends',
            thumbnail: null,
            requires_server_id: true,
          },
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    }) as AxiosAdapter;

    try {
      const detail = await fetchGameDetail('  mobile-legends ', undefined, controller.signal);

      assert.equal(capturedUrl, '/games/mobile-legends');
      assert.equal(capturedSignal, controller.signal);
      assert.deepEqual(detail.platforms, []);
      assert.deepEqual(detail.genres, []);
      assert.deepEqual(detail.tags, []);
      assert.deepEqual(detail.products, []);
    } finally {
      api.defaults.adapter = originalAdapter;
      api.defaults.baseURL = originalBaseUrl;
    }
  });
});
