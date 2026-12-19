import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { authService } from '@/features/auth/services/auth.service';
import {
  RESEND_COOLDOWN_SECONDS,
  classifyVerificationError,
  parseEmailVerificationParams,
  resolveResendCooldownSeconds,
} from '@/features/auth/utils/email-verification';
import api, { ApiError } from '@/lib/axios';
import { getSafeRedirectPath } from '@/lib/form-errors';

describe('Phase 10.3 Email Verification Utilities & Service', () => {
  it('parseEmailVerificationParams membaca parameter signed URL tanpa mengubah signature atau hash', () => {
    const rawParams = new URLSearchParams({
      id: '42',
      hash: 'AbCdEf0123456789Hash',
      expires: '1799999999',
      signature: 'SigValue_MixedCase-123',
    });

    const parsed = parseEmailVerificationParams(rawParams);
    assert.deepEqual(parsed, {
      id: '42',
      hash: 'AbCdEf0123456789Hash',
      expires: '1799999999',
      signature: 'SigValue_MixedCase-123',
    });
  });

  it('parseEmailVerificationParams menolak parameter kosong, non-numerik, atau karakter kontrol/path', () => {
    assert.equal(
      parseEmailVerificationParams(
        new URLSearchParams({ id: '42', hash: 'abc', expires: '179999' })
      ),
      null
    );
    assert.equal(
      parseEmailVerificationParams(
        new URLSearchParams({
          id: 'not-numeric',
          hash: 'abc',
          expires: '179999',
          signature: 'sig',
        })
      ),
      null
    );
    assert.equal(
      parseEmailVerificationParams(
        new URLSearchParams({
          id: '42',
          hash: 'abc/def',
          expires: '179999',
          signature: 'sig',
        })
      ),
      null
    );
    assert.equal(
      parseEmailVerificationParams(
        new URLSearchParams({
          id: '42',
          hash: 'abc',
          expires: 'not-timestamp',
          signature: 'sig',
        })
      ),
      null
    );
  });

  it('authService.verifyEmail meneruskan parameter signed tanpa memerlukan Bearer token', async () => {
    const originalGet = api.get;
    let capturedUrl = '';
    let capturedConfig: Record<string, unknown> | undefined;

    api.get = (async (url: string, config?: Record<string, unknown>) => {
      capturedUrl = url;
      capturedConfig = config;
      return {
        data: {
          status: 'verified',
          message: 'Verifikasi Email Berhasil.',
        },
      };
    }) as unknown as typeof api.get;

    try {
      const response = await authService.verifyEmail({
        id: '15',
        hash: 'SampleHash123',
        expires: '1800000000',
        signature: 'ExactSignature987',
      });

      assert.equal(capturedUrl, '/email/verify/15/SampleHash123');
      assert.deepEqual(capturedConfig, {
        params: {
          expires: '1800000000',
          signature: 'ExactSignature987',
        },
        skipAuth: true,
      });
      assert.deepEqual(response, {
        status: 'verified',
        message: 'Verifikasi Email Berhasil.',
      });
    } finally {
      api.get = originalGet;
    }
  });

  it('authService.verifyEmail mengenali status already_verified dengan benar', async () => {
    const originalGet = api.get;

    api.get = (async () => ({
      data: {
        status: 'already_verified',
        message: 'Email sudah terverifikasi.',
      },
    })) as unknown as typeof api.get;

    try {
      const response = await authService.verifyEmail({
        id: '15',
        hash: 'SampleHash123',
        expires: '1800000000',
        signature: 'ExactSignature987',
      });

      assert.equal(response.status, 'already_verified');
      assert.equal(response.message, 'Email sudah terverifikasi.');
    } finally {
      api.get = originalGet;
    }
  });

  it('classifyVerificationError memisahkan link invalid/expired, rate limit, dan network/server error', () => {
    const forbidden = classifyVerificationError(
      new ApiError({ status: 403, code: 'FORBIDDEN', message: 'Invalid signature.' })
    );
    assert.equal(forbidden.kind, 'invalid_or_expired');
    assert.equal(forbidden.canRetry, false);

    const rateLimited = classifyVerificationError(
      new ApiError({
        status: 429,
        code: 'RATE_LIMITED',
        message: 'Too many requests',
        retryAfterSeconds: 45,
      })
    );
    assert.equal(rateLimited.kind, 'rate_limited');
    assert.equal(rateLimited.canRetry, true);
    assert.equal(rateLimited.retryAfterSeconds, 45);

    const networkErr = classifyVerificationError(
      new ApiError({ code: 'NETWORK_ERROR', message: 'Network failed' })
    );
    assert.equal(networkErr.kind, 'network_or_server');
    assert.equal(networkErr.canRetry, true);
  });

  it('resolveResendCooldownSeconds dan getSafeRedirectPath menjaga batas cooldown & redirect /verify-email', () => {
    assert.equal(resolveResendCooldownSeconds(), RESEND_COOLDOWN_SECONDS);
    assert.equal(resolveResendCooldownSeconds(2), 5);
    assert.equal(resolveResendCooldownSeconds(900), 300);
    assert.equal(resolveResendCooldownSeconds(45), 45);
    assert.equal(getSafeRedirectPath('/verify-email?id=1&hash=abc'), '/');
  });
});
