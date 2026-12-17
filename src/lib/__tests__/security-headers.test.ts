import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
  resolveApiConnectOrigin,
} from '@/lib/security-headers';

test('resolveApiConnectOrigin extracts origin only for http/https URLs', () => {
  assert.equal(resolveApiConnectOrigin('http://localhost:8000/api'), 'http://localhost:8000');
  assert.equal(resolveApiConnectOrigin('https://api.example.com/api'), 'https://api.example.com');
  assert.equal(resolveApiConnectOrigin('/api'), null);
  assert.equal(resolveApiConnectOrigin('javascript:alert(1)'), null);
  assert.equal(resolveApiConnectOrigin(undefined), null);
});

test('buildContentSecurityPolicy preserves Midtrans Sandbox without unsafe-eval or broad wildcards', () => {
  const csp = buildContentSecurityPolicy('http://127.0.0.1:8000/api');

  assert.equal(csp.includes('unsafe-eval'), false);
  assert.equal(csp.includes(' * '), false);
  assert.equal(csp.includes('https://app.sandbox.midtrans.com'), true);
  assert.equal(csp.includes('https://api.sandbox.midtrans.com'), true);
  assert.equal(csp.includes('http://127.0.0.1:8000'), true);
  assert.equal(csp.includes("frame-ancestors 'none'"), true);
});

test('buildSecurityHeaders returns required baseline and Report-Only CSP headers', () => {
  const headers = buildSecurityHeaders('http://localhost:8000/api');
  const map = new Map(headers.map((entry) => [entry.key, entry.value]));

  assert.equal(map.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(map.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.equal(map.get('X-Frame-Options'), 'DENY');
  assert.equal(
    map.get('Permissions-Policy'),
    'camera=(), microphone=(), geolocation=()'
  );
  assert.equal(
    map.has('Content-Security-Policy-Report-Only'),
    true
  );
});
