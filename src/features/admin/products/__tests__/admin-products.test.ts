import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  adminProductFormSchema,
  buildCreateAdminProductPayload,
  buildUpdateAdminProductPayload,
  isValidAdminProductBasePrice,
  isValidAdminProductPrice,
  parseDecimalToCentsKey,
} from '@/features/admin/products/schemas/admin-product.schema';
import { buildAdminProductsQueryParams } from '@/features/admin/products/services/admin-products.service';
import { ApiError, isApiError } from '@/lib/axios';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';
import type { AdminProduct } from '@/types';

describe('Phase 6C.4 Admin Products Query Keys, Params & Schema', () => {
  it('queryKeys.admin.products dan productDetail bersifat privat', () => {
    assert.equal(isPublicQueryKey(queryKeys.admin.productsRoot()), false);
    assert.equal(
      isPublicQueryKey(
        queryKeys.admin.products({
          q: 'diamonds',
          game_id: 1,
          product_type: 'currency',
          is_active: false,
          sort: 'price_asc',
          page: 2,
        })
      ),
      false
    );
    assert.equal(isPublicQueryKey(queryKeys.admin.productDetail(5)), false);
  });

  it('buildAdminProductsQueryParams memetakan filter dan sort dengan benar', () => {
    const params = buildAdminProductsQueryParams({
      q: '  86 Diamonds  ',
      game_id: 3,
      product_type: 'membership',
      is_active: false,
      sort: 'price_desc',
      page: 2,
      per_page: 25,
    });

    assert.deepEqual(params, {
      q: '86 Diamonds',
      game_id: 3,
      product_type: 'membership',
      is_active: false,
      sort: 'price_desc',
      page: 2,
      per_page: 25,
    });

    const defaultSort = buildAdminProductsQueryParams({ sort: 'default' });
    assert.equal('sort' in defaultSort, false);
  });

  it('validasi price, base_price nullable, presisi 2 desimal, dan sort_order boundaries', () => {
    assert.equal(parseDecimalToCentsKey('20000'), '000002000000');
    assert.equal(parseDecimalToCentsKey('20000.5'), '000002000050');
    assert.equal(parseDecimalToCentsKey('20000.50'), '000002000050');
    assert.equal(parseDecimalToCentsKey('20000.123'), null);

    assert.equal(isValidAdminProductPrice('20000'), true);
    assert.equal(isValidAdminProductPrice('0'), false);
    assert.equal(isValidAdminProductPrice('-100'), false);
    assert.equal(isValidAdminProductPrice('10000000000.00'), false);

    assert.equal(isValidAdminProductBasePrice(''), true);
    assert.equal(isValidAdminProductBasePrice('0'), true);
    assert.equal(isValidAdminProductBasePrice('-1'), false);

    const valid = adminProductFormSchema.safeParse({
      game_id: 1,
      name: '86 Diamonds',
      price: '20000.50',
      base_price: '',
      product_type: 'currency',
      sort_order: 0,
      is_active: true,
    });
    assert.equal(valid.success, true);

    const invalid = adminProductFormSchema.safeParse({
      game_id: 0,
      name: '',
      price: '20000.123',
      base_price: '-5',
      product_type: 'invalid_type',
      sort_order: 2_147_483_648,
      is_active: true,
    });
    assert.equal(invalid.success, false);
  });

  it('buildCreateAdminProductPayload menormalisasi base_price kosong menjadi null tanpa floating point', () => {
    const payload = buildCreateAdminProductPayload({
      game_id: 2,
      name: '  Weekly Pass  ',
      price: '28000.50',
      base_price: '  ',
      product_type: 'membership',
      sort_order: 3,
      is_active: true,
    });

    assert.deepEqual(payload, {
      game_id: 2,
      name: 'Weekly Pass',
      price: '28000.50',
      base_price: null,
      product_type: 'membership',
      sort_order: 3,
      is_active: true,
    });
  });

  it('buildUpdateAdminProductPayload hanya mengirim field yang benar-benar berubah dan menjaga game_id serta harga setara', () => {
    const initial: AdminProduct = {
      id: 10,
      game_id: 1,
      name: '86 Diamonds',
      price: '20000.00',
      base_price: '17000.00',
      product_type: 'currency',
      product_type_label: 'In-Game Currency',
      sort_order: 1,
      is_active: true,
      orders_count: 4,
      created_at: null,
      updated_at: null,
    };

    const payload = buildUpdateAdminProductPayload(
      {
        game_id: 1,
        name: '86 Diamonds Promo',
        price: '20000',
        base_price: '17000.00',
        product_type: 'currency',
        sort_order: 1,
        is_active: true,
      },
      initial
    );

    assert.deepEqual(payload, {
      name: '86 Diamonds Promo',
    });
    assert.equal('game_id' in payload, false);
    assert.equal('price' in payload, false);
    assert.equal('base_price' in payload, false);
  });

  it('ApiError mempertahankan status HTTP 409 untuk penanganan business error', () => {
    const conflict = new ApiError({
      status: 409,
      code: 'CONFLICT',
      message: 'Produk sudah memiliki pesanan.',
    });

    assert.equal(isApiError(conflict), true);
    assert.equal(conflict.status, 409);
    assert.equal(conflict.message, 'Produk sudah memiliki pesanan.');
  });
});
