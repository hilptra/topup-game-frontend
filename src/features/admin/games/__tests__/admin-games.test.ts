import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  adminGameFormSchema,
  buildCreateAdminGamePayload,
  buildUpdateAdminGamePayload,
  isValidAdminGameThumbnail,
} from '@/features/admin/games/schemas/admin-game.schema';
import { buildAdminGamesQueryParams } from '@/features/admin/games/services/admin-games.service';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';
import type { AdminGame } from '@/types';

describe('Phase 6B.4 Admin Games Query Keys, Params & Schema', () => {
  it('queryKeys.admin.games dan gameDetail bersifat privat', () => {
    assert.equal(isPublicQueryKey(queryKeys.admin.gamesRoot()), false);
    assert.equal(
      isPublicQueryKey(
        queryKeys.admin.games({ q: 'mobile', is_active: false, page: 2 })
      ),
      false
    );
    assert.equal(isPublicQueryKey(queryKeys.admin.gameDetail(10)), false);
  });

  it('buildAdminGamesQueryParams memetakan filter dan pagination dengan benar', () => {
    const params = buildAdminGamesQueryParams({
      q: '  mobile-legends  ',
      is_active: false,
      platform: 'mobile',
      genre: 'moba',
      tag: 'popular',
      page: 2,
      per_page: 20,
    });

    assert.deepEqual(params, {
      q: 'mobile-legends',
      is_active: false,
      platform: 'mobile',
      genre: 'moba',
      tag: 'popular',
      page: 2,
      per_page: 20,
    });
  });

  it('isValidAdminGameThumbnail menerima path /images/ dan URL HTTP/HTTPS serta menolak path berbahaya', () => {
    assert.equal(isValidAdminGameThumbnail(''), true);
    assert.equal(isValidAdminGameThumbnail('/images/games/ml.webp'), true);
    assert.equal(
      isValidAdminGameThumbnail('https://cdn.example.com/ml.webp'),
      true
    );

    assert.equal(isValidAdminGameThumbnail('//evil.com/x.png'), false);
    assert.equal(isValidAdminGameThumbnail('/images/../secret.png'), false);
    assert.equal(isValidAdminGameThumbnail('/images/bad\n.png'), false);
    assert.equal(isValidAdminGameThumbnail('C:\\games\\ml.png'), false);
    assert.equal(isValidAdminGameThumbnail('ftp://cdn.example.com/a.png'), false);
    assert.equal(isValidAdminGameThumbnail('games/ml.png'), false);
  });

  it('adminGameFormSchema memvalidasi nama, slug kebab-case, dan mengizinkan slug kosong', () => {
    const validEmptySlug = adminGameFormSchema.safeParse({
      name: 'Valorant',
      slug: '',
      thumbnail: '/images/games/valorant.webp',
      requires_server_id: false,
      is_active: true,
      platform_ids: [1],
      genre_ids: [2],
      tag_ids: [],
    });
    assert.equal(validEmptySlug.success, true);

    const invalidSlug = adminGameFormSchema.safeParse({
      name: 'Valorant',
      slug: 'Invalid Slug!',
      thumbnail: '',
      requires_server_id: false,
      is_active: true,
      platform_ids: [],
      genre_ids: [],
      tag_ids: [],
    });
    assert.equal(invalidSlug.success, false);
  });

  it('buildCreateAdminGamePayload tidak mengirim slug kosong dan menormalisasi thumbnail kosong menjadi null', () => {
    const payload = buildCreateAdminGamePayload({
      name: '  Honor of Kings  ',
      slug: '',
      thumbnail: '  ',
      requires_server_id: false,
      is_active: true,
      platform_ids: [2, 1, 2],
      genre_ids: [],
      tag_ids: [3],
    });

    assert.deepEqual(payload, {
      name: 'Honor of Kings',
      thumbnail: null,
      requires_server_id: false,
      is_active: true,
      platform_ids: [1, 2],
      genre_ids: [],
      tag_ids: [3],
    });
    assert.equal('slug' in payload, false);
  });

  it('buildUpdateAdminGamePayload tidak mengirim taxonomy atau field yang tidak berubah', () => {
    const initialGame: AdminGame = {
      id: 7,
      name: 'Mobile Legends',
      slug: 'mobile-legends',
      thumbnail: '/images/games/mobile-legends.webp',
      requires_server_id: true,
      is_active: true,
      products_count: 5,
      platform_ids: [1, 2],
      genre_ids: [3],
      tag_ids: [4],
      created_at: null,
      updated_at: null,
    };

    const payload = buildUpdateAdminGamePayload(
      {
        name: 'Mobile Legends: Bang Bang',
        slug: 'mobile-legends',
        thumbnail: '/images/games/mobile-legends.webp',
        requires_server_id: true,
        is_active: true,
        platform_ids: [2, 1],
        genre_ids: [3],
        tag_ids: [4, 5],
      },
      initialGame
    );

    assert.deepEqual(payload, {
      name: 'Mobile Legends: Bang Bang',
      tag_ids: [4, 5],
    });
    assert.equal('platform_ids' in payload, false);
    assert.equal('genre_ids' in payload, false);
    assert.equal('slug' in payload, false);
  });
});
