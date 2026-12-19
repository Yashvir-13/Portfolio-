import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session.js';
import { listStorageObjects } from '@/lib/supabaseStorage.js';

export async function GET() {
  const session = await getSession();
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [uploads, rootFiles] = await Promise.all([
      listStorageObjects('uploads', 200),
      listStorageObjects('', 100),
    ]);

    const seen = new Set();
    const formattedList = [];
    for (const file of [...uploads, ...rootFiles]) {
      if (seen.has(file.key)) continue;
      seen.add(file.key);
      formattedList.push(file);
    }

    formattedList.sort((a, b) => {
      const dateA = a.lastModified ? new Date(a.lastModified) : new Date(0);
      const dateB = b.lastModified ? new Date(b.lastModified) : new Date(0);
      return dateB - dateA;
    });

    return NextResponse.json({ success: true, files: formattedList });
  } catch (error) {
    console.error('List media error:', error);
    return NextResponse.json(
      { error: 'Failed to list media', details: error.message },
      { status: 500 }
    );
  }
}
