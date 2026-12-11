import Image from 'next/image';

const ALLOWED_IMAGE_HOSTS = [
  'img.youtube.com',
  'i.ytimg.com',
  'avatars.githubusercontent.com',
  'raw.githubusercontent.com',
];

function isOptimizableImage(src) {
  if (!src) return false;
  if (src.startsWith('/')) return true;
  try {
    const host = new URL(src).hostname;
    return host.endsWith('.neon.tech') || ALLOWED_IMAGE_HOSTS.includes(host);
  } catch {
    return false;
  }
}

/**
 * ArchiveMedia — Serves local & whitelisted images via Next/Image (AVIF/WebP + responsive sizes)
 * with explicit LCP prioritization (`isLcp` -> fetchPriority="high", eager), and falls back safely
 * for external CMS URLs or videos.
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

  if (isOptimizableImage(src)) {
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
    />
  );
}
