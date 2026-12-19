import pg from 'pg';
import { createDbRouter } from './router.js';

// All secrets are server-only. This module is ONLY imported in:
// - Server Components
// - Server Actions
// - API Route handlers
// - Seed/migration scripts
//
// Provider-agnostic PostgreSQL client powered by node-postgres (`pg`).
// Works reliably with Supabase Supavisor Transaction Pooler (port 6543),
// Neon poolers, Azure Postgres, and local Postgres without extended-protocol
// pipelining deadlocks, with automatic failover to DATABASE_URL_FALLBACK.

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

export function createPgTaggedClient(connectionString) {
  const pool = new pg.Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 8_000,
    ssl: shouldRequireSsl(connectionString) ? { rejectUnauthorized: false } : false,
  });

  async function sql(strings, ...values) {
    let text = '';
    for (let i = 0; i < strings.length; i += 1) {
      text += strings[i];
      if (i < values.length) {
        text += `$${i + 1}`;
      }
    }
    const result = await pool.query({ text, values });
    return result.rows;
  }

  sql.end = async () => {
    await pool.end();
  };

  return sql;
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
    createClient: createPgTaggedClient,
    cooldownMs,
  });

  globalThis[GLOBAL_CACHE_KEY] = { key: cacheKey, sql };
  return sql;
}

export function getDbStatus() {
  return getDb().getStatus();
}
