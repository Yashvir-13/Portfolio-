/**
 * Unified content access layer.
 * 
 * All database queries for content live here.
 * This module is SERVER-ONLY — never import in client components.
 * 
 * The public site calls getPublished* functions.
 * The Control Room calls getAll* and mutation functions.
 */

import { unstable_cache } from 'next/cache';
import { getDb } from './db/index.js';
import { hydrateContentRow, hydrateContentRows } from './contentHydration.js';
import archiveSnapshot from '../content/archive-snapshot.json';

// Public pages default to the bundled snapshot while Neon is unavailable.
// Set ARCHIVE_DATA_SOURCE=live after the quota resets to restore live reads.
const useSnapshotOnly = process.env.ARCHIVE_DATA_SOURCE !== 'live';

function sortSnapshotRows(rows) {
  return [...rows].sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
    const aOrder = Number.isFinite(a.display_order) ? a.display_order : Number.MAX_SAFE_INTEGER;
    const bOrder = Number.isFinite(b.display_order) ? b.display_order : Number.MAX_SAFE_INTEGER;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return String(b.date || '').localeCompare(String(a.date || ''));
  });
}

function getSnapshotByType(type, { source = null, limit = 100 } = {}) {
  const rows = archiveSnapshot.filter(
    (row) => row.type === type && (!source || row.source === source)
  );
  return hydrateContentRows(sortSnapshotRows(rows).slice(0, limit));
}

function getSnapshotByTypes(types, { limit = 100 } = {}) {
  const allowedTypes = new Set(types);
  return hydrateContentRows(
    sortSnapshotRows(archiveSnapshot.filter((row) => allowedTypes.has(row.type))).slice(0, limit)
  );
}

function getSnapshotBySlug(slug, type = null) {
  const row = archiveSnapshot.find((item) => item.slug === slug && (!type || item.type === type));
  return hydrateContentRow(row || null);
}

// =============================================================================
// PUBLIC QUERIES (used by the public archive pages)
// =============================================================================

const fetchPublishedByTypeCached = unstable_cache(
  async (type, source, limit, includeBody) => {
    const sql = getDb();

    if (source && includeBody) {
      return sql`
        SELECT id, slug, source, type, external_id, title, date, updated_at, excerpt,
               LEFT(body, 1500) AS body, thumbnail, hero_image, canonical_url, tags,
               featured, display_order, metadata
        FROM content_items
        WHERE type = ${type}
          AND status = 'published'
          AND hidden = false
          AND source = ${source}
        ORDER BY featured DESC, display_order ASC NULLS LAST, date DESC NULLS LAST, created_at DESC
        LIMIT ${limit}
      `;
    }

    if (source) {
      return sql`
        SELECT id, slug, source, type, external_id, title, date, updated_at, excerpt,
               thumbnail, hero_image, canonical_url, tags, featured, display_order, metadata
        FROM content_items
        WHERE type = ${type}
          AND status = 'published'
          AND hidden = false
          AND source = ${source}
        ORDER BY featured DESC, display_order ASC NULLS LAST, date DESC NULLS LAST, created_at DESC
        LIMIT ${limit}
      `;
    }

    if (includeBody) {
      return sql`
        SELECT id, slug, source, type, external_id, title, date, updated_at, excerpt,
               LEFT(body, 1500) AS body, thumbnail, hero_image, canonical_url, tags,
               featured, display_order, metadata
        FROM content_items
        WHERE type = ${type}
          AND status = 'published'
          AND hidden = false
        ORDER BY featured DESC, display_order ASC NULLS LAST, date DESC NULLS LAST, created_at DESC
        LIMIT ${limit}
      `;
    }

    return sql`
      SELECT id, slug, source, type, external_id, title, date, updated_at, excerpt,
             thumbnail, hero_image, canonical_url, tags, featured, display_order, metadata
      FROM content_items
      WHERE type = ${type}
        AND status = 'published'
        AND hidden = false
      ORDER BY featured DESC, display_order ASC NULLS LAST, date DESC NULLS LAST, created_at DESC
      LIMIT ${limit}
    `;
  },
  ['published-content-by-type'],
  { revalidate: 3600, tags: ['content'] }
);

/**
 * Get all published content of a given type, ordered by date descending.
 * Optionally filter by source or include a bounded body preview.
 */
export async function getPublishedContent(
  type,
  { source = null, limit = 100, includeBody = type === 'note' } = {}
) {
  if (useSnapshotOnly) return getSnapshotByType(type, { source, limit });
  try {
    const rows = await fetchPublishedByTypeCached(type, source || null, limit, Boolean(includeBody));
    return hydrateContentRows(rows);
  } catch (error) {
    console.warn('Public archive snapshot activated:', error?.message || error);
    return getSnapshotByType(type, { source, limit });
  }
}

const fetchPublishedMultiTypeCached = unstable_cache(
  async (typesKey, types, limit, includeBody) => {
    const sql = getDb();
    if (includeBody) {
      return sql`
        SELECT id, slug, source, type, external_id, title, date, updated_at, excerpt,
               LEFT(body, 1500) AS body, thumbnail, hero_image, canonical_url, tags,
               featured, display_order, metadata
        FROM content_items
        WHERE type = ANY(${types})
          AND status = 'published'
          AND hidden = false
        ORDER BY featured DESC, display_order ASC NULLS LAST, date DESC NULLS LAST, created_at DESC
        LIMIT ${limit}
      `;
    }
    return sql`
      SELECT id, slug, source, type, external_id, title, date, updated_at, excerpt,
             thumbnail, hero_image, canonical_url, tags, featured, display_order, metadata
      FROM content_items
      WHERE type = ANY(${types})
        AND status = 'published'
        AND hidden = false
      ORDER BY featured DESC, display_order ASC NULLS LAST, date DESC NULLS LAST, created_at DESC
      LIMIT ${limit}
    `;
  },
  ['published-content-multi-type'],
  { revalidate: 3600, tags: ['content'] }
);

/**
 * Get published content across multiple types (e.g., Writing = poem + essay + fragment).
 */
export async function getPublishedContentMultiType(
  types,
  { limit = 100, includeBody = false } = {}
) {
  if (useSnapshotOnly) return getSnapshotByTypes(types, { limit });
  const typesKey = Array.isArray(types) ? types.join(',') : String(types || '');
  try {
    const rows = await fetchPublishedMultiTypeCached(typesKey, types, limit, Boolean(includeBody));
    return hydrateContentRows(rows);
  } catch (error) {
    console.warn('Public archive snapshot activated:', error?.message || error);
    return getSnapshotByTypes(types, { limit });
  }
}

const fetchSitemapContentCached = unstable_cache(
  async (typesKey, types, limit) => {
    const sql = getDb();
    return sql`
      SELECT slug, date, updated_at
      FROM content_items
      WHERE type = ANY(${types})
        AND status = 'published'
        AND hidden = false
      ORDER BY date DESC NULLS LAST, created_at DESC
      LIMIT ${limit}
    `;
  },
  ['sitemap-content'],
  { revalidate: 3600, tags: ['content'] }
);

/**
 * Fetch minimal slug + timestamp columns for sitemap generation without transferring body/metadata.
 */
export async function getSitemapContent(types, { limit = 100 } = {}) {
  const arr = Array.isArray(types) ? types : [types];
  if (useSnapshotOnly) return getSnapshotByTypes(arr, { limit });
  try {
    const rows = await fetchSitemapContentCached(arr.join(','), arr, limit);
    return hydrateContentRows(rows);
  } catch (error) {
    console.warn('Public archive snapshot activated:', error?.message || error);
    return getSnapshotByTypes(arr, { limit });
  }
}

const fetchContentBySlugCached = unstable_cache(
  async (slug, type) => {
    const sql = getDb();

    if (type) {
      const rows = await sql`
        SELECT id, slug, source, type, external_id, title, date, updated_at, excerpt,
               body, thumbnail, hero_image, canonical_url, tags, featured, display_order, metadata
        FROM content_items
        WHERE slug = ${slug} AND type = ${type}
        LIMIT 1
      `;
      return rows[0] || null;
    }

    const rows = await sql`
      SELECT id, slug, source, type, external_id, title, date, updated_at, excerpt,
             body, thumbnail, hero_image, canonical_url, tags, featured, display_order, metadata
      FROM content_items
      WHERE slug = ${slug}
      LIMIT 1
    `;
    return rows[0] || null;
  },
  ['content-by-slug'],
  { revalidate: 3600, tags: ['content'] }
);

/**
 * Get a single published item by slug (and optionally type).
 * Slug uniqueness is per-type, so type is needed for unambiguous lookup.
 */
export async function getContentBySlug(slug, type = null) {
  if (useSnapshotOnly) return getSnapshotBySlug(slug, type);
  try {
    const row = await fetchContentBySlugCached(slug, type || null);
    return hydrateContentRow(row);
  } catch (error) {
    console.warn('Public archive snapshot activated:', error?.message || error);
    return getSnapshotBySlug(slug, type);
  }
}

/**
 * Get featured content for the homepage.
 */
export async function getFeaturedContent() {
  const sql = getDb();
  return sql`
    SELECT ci.*, hc.section, hc.display_order as homepage_order
    FROM homepage_curation hc
    JOIN content_items ci ON ci.id = hc.content_item_id
    WHERE hc.visible = true
      AND ci.status = 'published'
      AND ci.hidden = false
    ORDER BY hc.section, hc.display_order
  `;
}

// =============================================================================
// ADMIN QUERIES (used by the Control Room)
// =============================================================================

/**
 * Get all content of a given type, including drafts and archived items.
 */
export async function getAllContent(type, { includeDrafts = true, includeArchived = false } = {}) {
  const sql = getDb();

  const statuses = ['published'];
  if (includeDrafts) statuses.push('draft');
  if (includeArchived) statuses.push('archived');

  return sql`
    SELECT * FROM content_items
    WHERE type = ${type}
      AND status = ANY(${statuses})
    ORDER BY updated_at DESC
  `;
}

/**
 * Get a single content item by ID (admin — no status filter).
 */
export async function getContentById(id) {
  const sql = getDb();
  const rows = await sql`
    SELECT * FROM content_items WHERE id = ${id} LIMIT 1
  `;
  return rows[0] || null;
}

/**
 * Get content counts grouped by type and status (for dashboard).
 */
export async function getContentCounts() {
  const sql = getDb();
  return sql`
    SELECT type, status, COUNT(*)::int as count
    FROM content_items
    GROUP BY type, status
    ORDER BY type, status
  `;
}

const fetchSettingsCached = unstable_cache(
  async () => {
    const sql = getDb();
    try {
      const rows = await sql`SELECT key, value FROM settings`;
      const settings = {};
      for (const row of rows) {
        settings[row.key] = row.value;
      }
      return settings;
    } catch {
      return {};
    }
  },
  ['site-settings'],
  { revalidate: 3600, tags: ['settings'] }
);

/**
 * Get site settings from Data Cache (revalidated on settings save).
 */
export async function getSettings() {
  return fetchSettingsCached();
}

/**
 * Update site settings.
 */
export async function updateSettings(settings) {
  const sql = getDb();
  await sql`
    CREATE TABLE IF NOT EXISTS settings (
      key VARCHAR(255) PRIMARY KEY,
      value TEXT
    );
  `;
  for (const [key, value] of Object.entries(settings)) {
    await sql`
      INSERT INTO settings (key, value)
      VALUES (${key}, ${JSON.stringify(value)}::jsonb)
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
    `;
  }
}



/**
 * Create a new content item. Returns the created row.
 */
export async function createContent(data) {
  const sql = getDb();
  const rows = await sql`
    INSERT INTO content_items (
      title, slug, source, type, external_id,
      date, excerpt, body, thumbnail, hero_image,
      canonical_url, tags, featured, hidden, status,
      display_order, metadata
    ) VALUES (
      ${data.title},
      ${data.slug},
      ${data.source || 'native'},
      ${data.type},
      ${data.external_id || null},
      ${data.date || null},
      ${data.excerpt || null},
      ${data.body || null},
      ${data.thumbnail || null},
      ${data.hero_image || null},
      ${data.canonical_url || null},
      ${data.tags || []},
      ${data.featured || false},
      ${data.hidden || false},
      ${data.status || 'draft'},
      ${data.display_order || 0},
      ${JSON.stringify(data.metadata || {})}::jsonb
    )
    RETURNING *
  `;
  return rows[0];
}

/**
 * Update an existing content item. Returns the updated row.
 */
export async function updateContent(id, data) {
  const sql = getDb();
  const rows = await sql`
    UPDATE content_items SET
      title = COALESCE(${data.title ?? null}, title),
      slug = COALESCE(${data.slug ?? null}, slug),
      type = COALESCE(${data.type ?? null}, type),
      date = COALESCE(${data.date ?? null}, date),
      excerpt = COALESCE(${data.excerpt ?? null}, excerpt),
      body = COALESCE(${data.body ?? null}, body),
      thumbnail = COALESCE(${data.thumbnail ?? null}, thumbnail),
      hero_image = COALESCE(${data.hero_image ?? null}, hero_image),
      canonical_url = COALESCE(${data.canonical_url ?? null}, canonical_url),
      external_id = COALESCE(${data.external_id ?? null}, external_id),
      tags = COALESCE(${data.tags ?? null}, tags),
      featured = COALESCE(${data.featured ?? null}, featured),
      hidden = COALESCE(${data.hidden ?? null}, hidden),
      status = COALESCE(${data.status ?? null}, status),
      display_order = COALESCE(${data.display_order ?? null}, display_order),
      metadata = COALESCE(${data.metadata ? JSON.stringify(data.metadata) : null}::jsonb, metadata),
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] || null;
}

/**
 * Archive a content item (soft-delete).
 */
export async function archiveContent(id) {
  return updateContent(id, { status: 'archived' });
}

/**
 * Permanently delete a content item. Use with caution — prefer archiveContent.
 */
export async function permanentlyDeleteContent(id) {
  const sql = getDb();
  const rows = await sql`
    DELETE FROM content_items WHERE id = ${id} RETURNING *
  `;
  return rows[0] || null;
}

// =============================================================================
// EXPORT (for backup / portability)
// =============================================================================

/**
 * Export all content as a JSON-serializable array.
 */
export async function exportAllContent() {
  const sql = getDb();
  return sql`
    SELECT * FROM content_items ORDER BY type, date DESC NULLS LAST
  `;
}

// =============================================================================
// EXTERNAL SOURCES (used by Control Room and feed sync)
// =============================================================================

/**
 * Get all external sources with their status.
 */
export async function getExternalSources() {
  const sql = getDb();
  return sql`SELECT * FROM external_sources WHERE enabled = true ORDER BY name`;
}

/**
 * Update external source after a sync attempt.
 */
export async function updateSourceStatus(name, { lastFetched, lastError, itemCount }) {
  const sql = getDb();
  await sql`
    UPDATE external_sources SET
      last_fetched = COALESCE(${lastFetched || null}, last_fetched),
      last_error = ${lastError || null},
      item_count = COALESCE(${itemCount ?? null}, item_count)
    WHERE name = ${name}
  `;
}

/**
 * Upsert a content item from an external feed.
 * Matches by (source, external_id). Never overwrites manual curation flags.
 */
export async function upsertExternalContent(data) {
  const sql = getDb();
  const rows = await sql`
    INSERT INTO content_items (
      title, slug, source, type, external_id,
      date, excerpt, body, thumbnail, hero_image,
      canonical_url, tags, status, metadata
    ) VALUES (
      ${data.title},
      ${data.slug},
      ${data.source},
      ${data.type},
      ${data.external_id},
      ${data.date || null},
      ${data.excerpt || null},
      ${data.body || null},
      ${data.thumbnail || null},
      ${data.hero_image || null},
      ${data.canonical_url || null},
      ${data.tags || []},
      'published',
      ${JSON.stringify(data.metadata || {})}::jsonb
    )
    ON CONFLICT (source, external_id) WHERE external_id IS NOT NULL
    DO UPDATE SET
      title = EXCLUDED.title,
      date = EXCLUDED.date,
      excerpt = COALESCE(NULLIF(EXCLUDED.excerpt, ''), content_items.excerpt),
      body = COALESCE(NULLIF(EXCLUDED.body, ''), content_items.body),
      thumbnail = COALESCE(NULLIF(EXCLUDED.thumbnail, ''), content_items.thumbnail),
      hero_image = COALESCE(NULLIF(EXCLUDED.hero_image, ''), content_items.hero_image),
      canonical_url = COALESCE(NULLIF(EXCLUDED.canonical_url, ''), content_items.canonical_url),
      tags = CASE WHEN cardinality(EXCLUDED.tags) > 0 THEN EXCLUDED.tags ELSE content_items.tags END,
      metadata = content_items.metadata || EXCLUDED.metadata,
      updated_at = NOW()
    RETURNING *
  `;
  return rows[0];
}
