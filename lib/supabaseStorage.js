const DEFAULT_BUCKET = 'media';

/**
 * Resolve server-only Supabase Storage configuration.
 * Never expose SUPABASE_SERVICE_ROLE_KEY to client code or NEXT_PUBLIC_ vars.
 */
export function getSupabaseStorageConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = String(process.env.SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET).trim();

  if (!url) {
    throw new Error('SUPABASE_URL environment variable is not set.');
  }
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY environment variable is not set.');
  }

  return { url, serviceRoleKey, bucket };
}

export function getPublicStorageUrl(objectPath, { url, bucket } = getSupabaseStorageConfig()) {
  const encodedPath = objectPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `${url}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
}

/**
 * Create a short-lived signed upload URL so /control uploads go directly from the
 * browser to Supabase Storage without exposing the service role key or hitting
 * serverless request body limits.
 */
export async function createSignedUploadUrl(objectPath) {
  const { url, serviceRoleKey, bucket } = getSupabaseStorageConfig();
  const encodedPath = objectPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const res = await fetch(
    `${url}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${encodedPath}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Supabase Storage sign failed (${res.status}): ${detail || res.statusText}`);
  }

  const data = await res.json();
  const relativeOrAbsolute = data.url || '';
  const uploadUrl = relativeOrAbsolute.startsWith('http')
    ? relativeOrAbsolute
    : `${url}/storage/v1${relativeOrAbsolute}`;

  return {
    uploadUrl,
    method: 'PUT',
    headers: { 'x-upsert': 'true' },
    publicUrl: getPublicStorageUrl(objectPath, { url, bucket }),
    key: objectPath,
  };
}

/**
 * List uploaded objects inside a prefix in Supabase Storage.
 */
export async function listStorageObjects(prefix = 'uploads', limit = 200) {
  const { url, serviceRoleKey, bucket } = getSupabaseStorageConfig();

  const res = await fetch(`${url}/storage/v1/object/list/${encodeURIComponent(bucket)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${serviceRoleKey}`,
      apikey: serviceRoleKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prefix,
      limit,
      offset: 0,
      sortBy: { column: 'updated_at', order: 'desc' },
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Supabase Storage list failed (${res.status}): ${detail || res.statusText}`);
  }

  const items = await res.json();
  const cleanPrefix = prefix.replace(/^\/+|\/+$/g, '');

  return (Array.isArray(items) ? items : [])
    .filter((entry) => entry && entry.id !== null && entry.name)
    .map((entry) => {
      const key = cleanPrefix ? `${cleanPrefix}/${entry.name}` : entry.name;
      return {
        key,
        size: entry.metadata?.size ?? null,
        lastModified: entry.updated_at || entry.created_at || null,
        url: getPublicStorageUrl(key, { url, bucket }),
      };
    });
}
