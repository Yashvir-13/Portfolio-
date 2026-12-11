import Image from 'next/image';

/**
 * ArchiveMedia — Serves local `/images/*` assets via Next/Image (AVIF/WebP + responsive sizes)
 * and renders external CDN URLs (Neon Storage, YouTube, Drive) directly via <img> so
 * Next's server-side optimizer never times out on remote fetches.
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
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        autoPlay
        muted
        loop
        playsInline
        preload={isLcp ? 'auto' : 'metadata'}
      />
    );
  }

  if (src.startsWith('/')) {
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

  return (
    <img
      ref={mediaRef}
      src={src}
      alt={alt}
      fetchPriority={isLcp ? 'high' : undefined}
      loading={isLcp ? 'eager' : 'lazy'}
      decoding={isLcp ? 'sync' : 'async'}
      className={className}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
  );
}
