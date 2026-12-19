import test from 'node:test';
import assert from 'node:assert/strict';
import { createDbRouter, isFallbackEligibleError } from '../lib/db/router.js';

test('isFallbackEligibleError matches quota, HTTP 402, and connection failures but rejects SQL bugs', () => {
  assert.equal(
    isFallbackEligibleError(
      new Error('Server error (HTTP status 402): Your account or project has exceeded the quota.')
    ),
    true
  );
  assert.equal(isFallbackEligibleError(Object.assign(new Error('nope'), { code: 'ECONNREFUSED' })), true);
  assert.equal(isFallbackEligibleError(Object.assign(new Error('down'), { code: '57P03' })), true);
  assert.equal(isFallbackEligibleError(Object.assign(new Error('resources'), { code: '53000' })), true);
  assert.equal(isFallbackEligibleError(Object.assign(new Error('syntax'), { code: '42601' })), false);
  assert.equal(isFallbackEligibleError(Object.assign(new Error('missing table'), { code: '42P01' })), false);
  assert.equal(isFallbackEligibleError(Object.assign(new Error('duplicate key'), { code: '23505' })), false);
});

test('createDbRouter switches to fallback on quota error, caches cooldown, and retries primary after expiry', async () => {
  let clock = 1000;
  let primaryCalls = 0;
  let fallbackCalls = 0;
  let fallbackNoticeCount = 0;

  const sql = createDbRouter({
    primaryUrl: 'postgres://primary',
    fallbackUrl: 'postgres://fallback',
    cooldownMs: 10_000,
    now: () => clock,
    onFallback: () => {
      fallbackNoticeCount += 1;
    },
    createClient: (url) => {
      if (url === 'postgres://primary') {
        return async () => {
          primaryCalls += 1;
          if (clock < 15_000) {
            throw new Error('Server error (HTTP status 402): exceeded the quota');
          }
          return [{ source: 'primary' }];
        };
      }
      return async () => {
        fallbackCalls += 1;
        return [{ source: 'fallback' }];
      };
    },
  });

  // First query hits primary -> 402 -> falls back and enters cooldown
  assert.deepEqual(await sql`SELECT 1`, [{ source: 'fallback' }]);
  assert.equal(primaryCalls, 1);
  assert.equal(fallbackCalls, 1);
  assert.equal(fallbackNoticeCount, 1);
  assert.equal(sql.getStatus().usingFallback, true);

  // Second query during cooldown goes straight to fallback
  clock = 5_000;
  assert.deepEqual(await sql`SELECT 2`, [{ source: 'fallback' }]);
  assert.equal(primaryCalls, 1);
  assert.equal(fallbackCalls, 2);

  // After cooldown expires and primary recovers, router returns to primary
  clock = 20_000;
  assert.equal(sql.getStatus().usingFallback, false);
  assert.deepEqual(await sql`SELECT 3`, [{ source: 'primary' }]);
  assert.equal(primaryCalls, 2);
  assert.equal(fallbackCalls, 2);
});

test('createDbRouter does not mask non-retryable SQL errors with fallback', async () => {
  let fallbackCalls = 0;

  const sql = createDbRouter({
    primaryUrl: 'postgres://primary',
    fallbackUrl: 'postgres://fallback',
    createClient: (url) => {
      if (url === 'postgres://primary') {
        return async () => {
          throw Object.assign(new Error('syntax error at or near "FROM"'), { code: '42601' });
        };
      }
      return async () => {
        fallbackCalls += 1;
        return [{ source: 'fallback' }];
      };
    },
  });

  await assert.rejects(() => sql`SELECT FROM`, /syntax error/);
  assert.equal(fallbackCalls, 0);
});

test('createDbRouter supports fallbackUrl alone when primaryUrl is omitted', async () => {
  const sql = createDbRouter({
    primaryUrl: '',
    fallbackUrl: 'postgres://fallback-only',
    createClient: () => async () => [{ ok: true }],
  });

  assert.deepEqual(await sql`SELECT 1`, [{ ok: true }]);
  assert.equal(sql.getStatus().hasFallback, false);
});
