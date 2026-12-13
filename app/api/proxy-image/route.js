import { NextResponse } from 'next/server';
import sharp from 'sharp';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');
  const widthParam = Number.parseInt(searchParams.get('w') || '0', 10);
  const targetWidth =
    Number.isFinite(widthParam) && widthParam > 0 ? Math.min(1600, Math.max(128, widthParam)) : 0;

  if (!url) {
    return new NextResponse('Missing URL', { status: 400 });
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch image');

    const inputBuffer = Buffer.from(await response.arrayBuffer());
    let outputBody = inputBuffer;
    let contentType = response.headers.get('Content-Type') || 'image/jpeg';

    if (targetWidth > 0) {
      try {
        outputBody = await sharp(inputBuffer)
          .rotate()
          .resize({ width: targetWidth, withoutEnlargement: true })
          .webp({ quality: 78 })
          .toBuffer();
        contentType = 'image/webp';
      } catch {
        // Fallback cleanly to original buffer when remote bytes are non-raster
      }
    }

    const headers = new Headers();
    headers.set('Content-Type', contentType);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('CDN-Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('Vercel-CDN-Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('Access-Control-Allow-Origin', '*');

    return new NextResponse(outputBody, { headers });
  } catch (error) {
    console.error('Image proxy error:', error);
    return new NextResponse('Failed to proxy image', { status: 500 });
  }
}
