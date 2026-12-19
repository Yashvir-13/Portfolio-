const RETRYABLE_SQLSTATE_CODES = new Set([
  '08000', // connection_exception
  '08001', // sqlclient_unable_to_establish_sqlconnection
  '08003', // connection_does_not_exist
  '08004', // sqlserver_rejected_establishment_of_sqlconnection
  '08006', // connection_failure
  '53000', // insufficient_resources (e.g. Neon quota exceeded over wire protocol)
  '53300', // too_many_connections
  '53400', // configuration_limit_exceeded
  '57P01', // admin_shutdown
  '57P02', // crash_shutdown
  '57P03', // cannot_connect_now
]);

const RETRYABLE_NODE_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EPIPE',
  'CONNECT_TIMEOUT',
  'CONNECTION_ENDED',
  'CONNECTION_CLOSED',
  'CONNECTION_DESTROYED',
]);

const RETRYABLE_MESSAGE_RE =
  /exceeded the quota|quota exceeded|http status 402|payment required|connect_timeout|connection terminated|connection closed|connection refused|econnrefused|econnreset|etimedout|enotfound|fetch failed|server closed the connection|too many connections|cannot connect now|shutting down/i;

/**
 * Determine whether a database error represents a connectivity, outage, or quota
 * failure (eligible for fallback) rather than a SQL syntax or data integrity error.
 */
export function isFallbackEligibleError(err) {
  if (!err) return false;
  const code = String(err.code || err.cause?.code || '').toUpperCase();
  if (RETRYABLE_SQLSTATE_CODES.has(code) || RETRYABLE_NODE_CODES.has(code)) {
    return true;
  }

  const status = Number(err.status || err.statusCode || err.cause?.status || 0);
  if (status === 402 || status === 502 || status === 503 || status === 504) {
    return true;
  }

  const msg = String(err.message || err.cause?.message || '');
  return RETRYABLE_MESSAGE_RE.test(msg);
}

/**
 * Create a tagged-template SQL executor that routes to primaryUrl and
 * transparently falls back to fallbackUrl when primary hits quota or outage errors.
 */
export function createDbRouter({
  primaryUrl,
  fallbackUrl = '',
  createClient,
  cooldownMs = 60_000,
  now = () => Date.now(),
  onFallback = (err) => {
    console.warn(
      'Primary database unavailable; switching to DATABASE_URL_FALLBACK:',
      err?.message || err
    );
  },
}) {
  if (!primaryUrl && !fallbackUrl) {
    throw new Error(
      'DATABASE_URL environment variable is not set. ' +
        'Add it to your .env.local file or Vercel environment variables.'
    );
  }

  const effectivePrimaryUrl = primaryUrl || fallbackUrl;
  const effectiveFallbackUrl =
    primaryUrl && fallbackUrl && fallbackUrl !== primaryUrl ? fallbackUrl : '';

  let primaryClient = null;
  let fallbackClient = null;
  let primaryDownUntil = 0;

  const getPrimary = () => {
    if (!primaryClient) primaryClient = createClient(effectivePrimaryUrl);
    return primaryClient;
  };

  const getFallback = () => {
    if (!effectiveFallbackUrl) return null;
    if (!fallbackClient) fallbackClient = createClient(effectiveFallbackUrl);
    return fallbackClient;
  };

  async function sql(strings, ...values) {
    const hasFallback = Boolean(effectiveFallbackUrl);
    const inCooldown = hasFallback && now() < primaryDownUntil;

    if (inCooldown) {
      return getFallback()(strings, ...values);
    }

    try {
      return await getPrimary()(strings, ...values);
    } catch (err) {
      if (hasFallback && isFallbackEligibleError(err)) {
        primaryDownUntil = now() + cooldownMs;
        onFallback?.(err);
        return getFallback()(strings, ...values);
      }
      throw err;
    }
  }

  sql.getStatus = () => ({
    hasFallback: Boolean(effectiveFallbackUrl),
    usingFallback: Boolean(effectiveFallbackUrl) && now() < primaryDownUntil,
    cooldownRemainingMs: Math.max(0, primaryDownUntil - now()),
  });

  sql.end = async (options) => {
    const tasks = [];
    if (primaryClient?.end) tasks.push(primaryClient.end(options));
    if (fallbackClient?.end) tasks.push(fallbackClient.end(options));
    await Promise.allSettled(tasks);
  };

  return sql;
}
