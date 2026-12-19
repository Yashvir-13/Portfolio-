import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSession } from '@/lib/session.js';
import { createSignedUploadUrl } from '@/lib/supabaseStorage.js';

export async function POST(request) {
  const session = await getSession();
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { filename } = await request.json();

    if (!filename) {
      return NextResponse.json({ error: 'No filename provided' }, { status: 400 });
    }

    const rawExt = String(filename).split('.').pop() || 'bin';
    const ext = rawExt.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
    const uuid = crypto.randomUUID();
    const key = `uploads/${uuid}.${ext}`;

    const signed = await createSignedUploadUrl(key);

    return NextResponse.json({
      success: true,
      uploadUrl: signed.uploadUrl,
      method: signed.method,
      headers: signed.headers,
      publicUrl: signed.publicUrl,
      key: signed.key,
    });
  } catch (error) {
    console.error('Presign error:', error);
    return NextResponse.json(
      { error: 'Failed to generate upload URL', details: error.message },
      { status: 500 }
    );
  }
}
