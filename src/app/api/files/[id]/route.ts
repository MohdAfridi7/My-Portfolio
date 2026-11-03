import { NextResponse, type NextRequest } from 'next/server';
import { getDb } from '@/lib/mongodb';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\w-]{6,32}$/.test(id)) return new NextResponse('Not found', { status: 404 });
  const db = await getDb().catch(() => null);
  const doc = db ? await db.collection('files').findOne({ _id: id as never }) : null;
  if (!doc) return new NextResponse('Not found', { status: 404 });
  const bytes: Uint8Array = doc.data.buffer;
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      'Content-Type': doc.contentType,
      // ids are random and never reused, so the content is immutable
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Disposition': `inline; filename="${String(doc.name).replace(/[^\w.\- ]/g, '_')}"`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
