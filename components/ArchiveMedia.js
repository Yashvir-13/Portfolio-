import Image from 'next/image';
import { optimizeMediaUrl } from '@/lib/contentHydration';

function isLocalOptimizable(src) {
  return Boolean(src && src.startsWith('/'));
}

/**
 * ArchiveMedia — Optimizes local `/images/*` via Next/Image (AVIF/WebP + responsive sizes)
 * while loading remote CMS/S3 URLs directly in the browser to avoid server proxy timeouts.
 */
export default function ArchiveMedia({
  src,
  alt = '',
  className = '',
  sizes = '(max-width: 768px) 100vw, 75vw',
  isLcp = false,
  mediaRef = null,
}) {
  if (!src) return null;

  if (src.match(/\.(mp4|webm|ogg)$/i)) {
    return (
      <video
        ref={mediaRef}
        src={src}
        className={className}
        autoPlay
        muted
        loop
        playsInline
        preload={isLcp ? 'auto' : 'metadata'}
      />
    );
  }

  if (isLocalOptimizable(src)) {
    return (
      <Image
        ref={mediaRef}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={isLcp}
        fetchPriority={isLcp ? 'high' : undefined}
        loading={isLcp ? 'eager' : 'lazy'}
        className={className}
      />
    );
  }

  const resolvedSrc = optimizeMediaUrl(src, 1200);

  return (
    <img
      ref={mediaRef}
      src={resolvedSrc}
      alt={alt}
      fetchPriority={isLcp ? 'high' : undefined}
      loading={isLcp ? 'eager' : 'lazy'}
      decoding={isLcp ? 'sync' : 'async'}
      className={className}
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
    />
  );
}
