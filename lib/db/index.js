import postgres from 'postgres';
import { createDbRouter } from './router.js';

// All secrets are server-only. This module is ONLY imported in:
// - Server Components
// - Server Actions
// - API Route handlers
// - Seed/migration scripts
//
// Provider-agnostic Postgres client supporting Supabase (pooler/direct), Neon,
// Azure Postgres, or standard local Postgres via DATABASE_URL, with optional
// automatic failover to DATABASE_URL_FALLBACK on outage or quota (HTTP 402) errors.

function shouldRequireSsl(connectionString) {
  try {
    const parsed = new URL(connectionString);
    if (parsed.searchParams.has('sslmode')) {
      return parsed.searchParams.get('sslmode') !== 'disable';
    }
    return parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1';
  } catch {
    return true;
  }
}

function createPgClient(connectionString) {
  return postgres(connectionString, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 8,
    // Required for PgBouncer / Supabase Transaction Pooler (port 6543) compatibility
    prepare: false,
    ssl: shouldRequireSsl(connectionString) ? 'require' : false,
  });
}

const GLOBAL_CACHE_KEY = '__livingArchiveDbCache';

export function getDb() {
  const primaryUrl = process.env.DATABASE_URL || '';
  const fallbackUrl = process.env.DATABASE_URL_FALLBACK || '';
  const cacheKey = `${primaryUrl}||${fallbackUrl}`;

  const cached = globalThis[GLOBAL_CACHE_KEY];
  if (cached && cached.key === cacheKey && cached.sql) {
    return cached.sql;
  }

  const parsedCooldown = Number.parseInt(process.env.DB_FALLBACK_COOLDOWN_MS || '', 10);
  const cooldownMs = Number.isFinite(parsedCooldown) && parsedCooldown >= 0 ? parsedCooldown : 60_000;

  const sql = createDbRouter({
    primaryUrl,
    fallbackUrl,
    createClient: createPgClient,
    cooldownMs,
  });

  globalThis[GLOBAL_CACHE_KEY] = { key: cacheKey, sql };
  return sql;
}

export function getDbStatus() {
  return getDb().getStatus();
}
