/**
 * One-command authoritative migration & reconciliation from Neon -> Supabase.
 *
 * Run once Neon's quota resets (2027-01-01T00:00:00Z):
 *   node --env-file=.env.local scripts/migrate-neon-to-supabase.mjs --dry-run
 *   node --env-file=.env.local scripts/migrate-neon-to-supabase.mjs
 *
 * Flags:
 *   --dry-run     Print exact changes without modifying Supabase.
 *   --skip-media  Migrate Postgres tables only (skip S3 -> Supabase Storage copy).
 *   --keep-extra  Keep Supabase content_items rows that don't exist in Neon
 *                 (by default, starter/placeholder rows absent from Neon are removed
 *                 so Notes, Not Yet, Writings, and Photographs match Neon exactly).
 *
 * Environment variables (.env.local):
 *   DATABASE_URL               Supabase Transaction/Session pooler URL (destination)
 *   DATABASE_URL_FALLBACK      Neon Postgres URL (source; or pass NEON_DATABASE_URL)
 *   SUPABASE_URL               https://<project-ref>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY  Server-only key for Supabase Storage uploads
 *   SUPABASE_STORAGE_BUCKET    Defaults to "media"
 *   AWS_ENDPOINT_URL_S3        Neon Object Storage S3 endpoint
 *   AWS_ACCESS_KEY_ID          Neon Object Storage key id
 *   AWS_SECRET_ACCESS_KEY      Neon Object Storage secret key
 *   AWS_REGION                 Defaults to "us-east-2"
 */

import postgres from 'postgres';
import { S3Client, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { getPublicStorageUrl, getSupabaseStorageConfig } from '../lib/supabaseStorage.js';

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const SKIP_MEDIA = args.has('--skip-media');
const KEEP_EXTRA = args.has('--keep-extra');

const neonUrl = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL_FALLBACK || '';
const supabaseUrl = process.env.DATABASE_URL || '';

if (!neonUrl || !supabaseUrl) {
  console.error('Missing NEON_DATABASE_URL/DATABASE_URL_FALLBACK or DATABASE_URL.');
  process.exit(1);
}
if (neonUrl === supabaseUrl) {
  console.error('Source (Neon) and destination (Supabase) URLs must be different.');
  process.exit(1);
}

const neon = postgres(neonUrl, { max: 2, prepare: false, ssl: 'require', connect_timeout: 10 });
const supa = postgres(supabaseUrl, { max: 2, prepare: false, ssl: 'require', connect_timeout: 10 });

const MIME_BY_EXT = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  webm: 'video/webm',
  ogg: 'video/ogg',
  mov: 'video/quicktime',
  pdf: 'application/pdf',
};

function guessMime(key) {
  const ext = String(key).split('.').pop()?.toLowerCase() || '';
  return MIME_BY_EXT[ext] || 'application/octet-stream';
}

function replaceUrls(value, urlMap) {
  if (!value || urlMap.size === 0) return value;
  if (typeof value === 'string') {
    let out = value;
    for (const [oldUrl, newUrl] of urlMap.entries()) {
      if (out.includes(oldUrl)) out = out.replaceAll(oldUrl, newUrl);
    }
    return out;
  }
  if (Array.isArray(value)) return value.map((item) => replaceUrls(item, urlMap));
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = replaceUrls(v, urlMap);
    return out;
  }
  return value;
}

async function migrateMedia(urlMap) {
  const endpoint = (process.env.AWS_ENDPOINT_URL_S3 || '').replace(/\/+$/, '');
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID || '';
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || '';

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    console.log('Skipping media copy: Neon S3 env vars not fully set.');
    return;
  }

  const supaCfg = getSupabaseStorageConfig();
  const s3 = new S3Client({
    region: process.env.AWS_REGION || 'us-east-2',
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });

  const listed = await s3.send(new ListObjectsV2Command({ Bucket: 'media' }));
  const objects = listed.Contents || [];
  console.log(`Found ${objects.length} Neon Storage object(s) in bucket "media".`);

  for (const obj of objects) {
    const key = obj.Key;
    const oldUrl = `${endpoint}/media/${key}`;
    const newUrl = getPublicStorageUrl(key, supaCfg);
    urlMap.set(oldUrl, newUrl);

    if (DRY_RUN) {
      console.log(`  [dry-run] copy ${key} (${obj.Size || 0} B) -> ${newUrl}`);
      continue;
    }

    const getRes = await s3.send(new GetObjectCommand({ Bucket: 'media', Key: key }));
    const bytes = await getRes.Body.transformToByteArray();
    const contentType = getRes.ContentType || guessMime(key);
    const encodedPath = key.split('/').map(encodeURIComponent).join('/');

    const uploadRes = await fetch(
      `${supaCfg.url}/storage/v1/object/${encodeURIComponent(supaCfg.bucket)}/${encodedPath}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${supaCfg.serviceRoleKey}`,
          apikey: supaCfg.serviceRoleKey,
          'Content-Type': contentType,
          'x-upsert': 'true',
        },
        body: bytes,
      }
    );

    if (!uploadRes.ok) {
      const detail = await uploadRes.text().catch(() => '');
      throw new Error(`Failed uploading ${key} (${uploadRes.status}): ${detail}`);
    }
    console.log(`  copied ${key} (${bytes.byteLength} B) -> Supabase Storage`);
  }
}

async function run() {
  console.log(`Mode: ${DRY_RUN ? 'DRY RUN (no writes)' : 'LIVE MIGRATION'}`);
  const urlMap = new Map();

  // 1. Verify Neon is unlocked and read all source tables
  const neonContent = await neon`SELECT * FROM content_items ORDER BY id ASC`;
  const neonSources = await neon`SELECT * FROM external_sources ORDER BY id ASC`.catch(() => []);
  const neonSettings = await neon`SELECT * FROM settings ORDER BY key ASC`.catch(() => []);
  const neonCuration = await neon`SELECT * FROM homepage_curation ORDER BY id ASC`.catch(() => []);
  const neonMedia = await neon`SELECT * FROM media ORDER BY id ASC`.catch(() => []);

  console.log(
    `Neon rows: content_items=${neonContent.length}, external_sources=${neonSources.length}, settings=${neonSettings.length}, homepage_curation=${neonCuration.length}, media=${neonMedia.length}`
  );

  // 2. Copy media files Neon S3 -> Supabase Storage and build URL rewrite map
  if (!SKIP_MEDIA) {
    await migrateMedia(urlMap);
  } else {
    console.log('Skipping media copy (--skip-media).');
  }

  // 3. Reconcile content_items (Neon wins completely over partial/starter rows)
  const existingSupa = await supa`SELECT id, slug, type, title, source FROM content_items`;
  const neonKeys = new Set(neonContent.map((r) => `${r.slug}::${r.type}`));
  const toDelete = existingSupa.filter((r) => !neonKeys.has(`${r.slug}::${r.type}`));

  console.log(`Upserting ${neonContent.length} content_items from Neon into Supabase.`);
  if (!KEEP_EXTRA && toDelete.length > 0) {
    console.log(
      `${DRY_RUN ? '[dry-run] Would remove' : 'Removing'} ${toDelete.length} extra/starter row(s) not present in Neon:`,
      toDelete.map((r) => `${r.type}/${r.slug} (${r.title})`)
    );
  }

  if (!DRY_RUN) {
    for (const row of neonContent) {
      const heroImage = replaceUrls(row.hero_image, urlMap);
      const thumbnail = replaceUrls(row.thumbnail, urlMap);
      const body = replaceUrls(row.body, urlMap);
      const excerpt = replaceUrls(row.excerpt, urlMap);
      const canonicalUrl = replaceUrls(row.canonical_url, urlMap);
      const metadata = replaceUrls(row.metadata || {}, urlMap);

      await supa`
        INSERT INTO content_items (
          title, slug, source, type, external_id, date, excerpt, body,
          thumbnail, hero_image, canonical_url, tags, featured, hidden,
          status, display_order, metadata, created_at, updated_at
        ) VALUES (
          ${row.title}, ${row.slug}, ${row.source}, ${row.type}, ${row.external_id},
          ${row.date}, ${excerpt}, ${body}, ${thumbnail}, ${heroImage},
          ${canonicalUrl}, ${row.tags || []}, ${Boolean(row.featured)}, ${Boolean(row.hidden)},
          ${row.status || 'draft'}, ${row.display_order || 0},
          ${JSON.stringify(metadata)}::jsonb, ${row.created_at || new Date()}, ${row.updated_at || new Date()}
        )
        ON CONFLICT (slug, type) DO UPDATE SET
          title = EXCLUDED.title,
          source = EXCLUDED.source,
          external_id = EXCLUDED.external_id,
          date = EXCLUDED.date,
          excerpt = EXCLUDED.excerpt,
          body = EXCLUDED.body,
          thumbnail = EXCLUDED.thumbnail,
          hero_image = EXCLUDED.hero_image,
          canonical_url = EXCLUDED.canonical_url,
          tags = EXCLUDED.tags,
          featured = EXCLUDED.featured,
          hidden = EXCLUDED.hidden,
          status = EXCLUDED.status,
          display_order = EXCLUDED.display_order,
          metadata = EXCLUDED.metadata,
          updated_at = EXCLUDED.updated_at
      `;
    }

    if (!KEEP_EXTRA && toDelete.length > 0) {
      for (const extra of toDelete) {
        await supa`DELETE FROM content_items WHERE id = ${extra.id}`;
      }
    }

    // 4. Reconcile external_sources
    for (const s of neonSources) {
      await supa`
        INSERT INTO external_sources (
          name, type, feed_url, display_name, content_type, enabled, last_fetched, last_error, item_count, config
        ) VALUES (
          ${s.name}, ${s.type}, ${s.feed_url}, ${s.display_name}, ${s.content_type},
          ${Boolean(s.enabled)}, ${s.last_fetched}, ${s.last_error}, ${s.item_count || 0},
          ${JSON.stringify(s.config || {})}::jsonb
        )
        ON CONFLICT (name) DO UPDATE SET
          type = EXCLUDED.type,
          feed_url = EXCLUDED.feed_url,
          display_name = EXCLUDED.display_name,
          content_type = EXCLUDED.content_type,
          enabled = EXCLUDED.enabled,
          config = EXCLUDED.config
      `;
    }

    // 5. Reconcile settings (rewriting any Neon Storage URLs like cv_url / profile_pic_url)
    for (const s of neonSettings) {
      const nextVal = replaceUrls(s.value, urlMap);
      await supa`
        INSERT INTO settings (key, value)
        VALUES (${s.key}, ${JSON.stringify(nextVal)}::jsonb)
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
      `;
    }

    // 6. Reconcile homepage_curation by mapping Neon content_item_id -> Supabase id via (slug, type)
    if (neonCuration.length > 0) {
      const neonById = new Map(neonContent.map((r) => [r.id, `${r.slug}::${r.type}`]));
      const supaAll = await supa`SELECT id, slug, type FROM content_items`;
      const supaByKey = new Map(supaAll.map((r) => [`${r.slug}::${r.type}`, r.id]));

      await supa`DELETE FROM homepage_curation`;
      for (const hc of neonCuration) {
        const key = neonById.get(hc.content_item_id);
        const targetId = key ? supaByKey.get(key) : null;
        if (!targetId) continue;
        await supa`
          INSERT INTO homepage_curation (content_item_id, section, display_order, visible)
          VALUES (${targetId}, ${hc.section}, ${hc.display_order || 0}, ${Boolean(hc.visible)})
        `;
      }
    }

    // 7. Reconcile media metadata rows
    if (neonMedia.length > 0) {
      const existingMedia = await supa`SELECT url FROM media`;
      const existingUrls = new Set(existingMedia.map((m) => m.url));
      for (const m of neonMedia) {
        const nextUrl = replaceUrls(m.url, urlMap);
        if (existingUrls.has(nextUrl)) continue;
        await supa`
          INSERT INTO media (filename, url, r2_key, alt_text, mime_type, size_bytes, width, height, blur_hash)
          VALUES (${m.filename}, ${nextUrl}, ${m.r2_key}, ${m.alt_text}, ${m.mime_type}, ${m.size_bytes}, ${m.width}, ${m.height}, ${m.blur_hash})
        `;
      }
    }

    const finalCounts = await supa`
      SELECT type, status, COUNT(*)::int AS count
      FROM content_items
      GROUP BY type, status
      ORDER BY type, status
    `;
    console.log('\nMigration complete! Supabase content_items counts:');
    console.table(finalCounts);
  }
}

run()
  .catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await Promise.allSettled([neon.end(), supa.end()]);
  });
