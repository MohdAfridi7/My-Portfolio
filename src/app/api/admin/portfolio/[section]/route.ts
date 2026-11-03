import { NextResponse, type NextRequest } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { isSectionKey, resetSection, saveSection } from '@/lib/content';

type Ctx = { params: Promise<{ section: string }> };

export async function PUT(req: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { section } = await params;
  if (!isSectionKey(section)) return NextResponse.json({ error: 'Unknown section' }, { status: 404 });
  const raw = await req.text();
  if (raw.length > 1_000_000) return NextResponse.json({ error: 'Payload too large' }, { status: 413 });
  try {
    const data = await saveSection(section, JSON.parse(raw));
    return NextResponse.json({ ok: true, data });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

/** Reset a section back to the built-in default. */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { section } = await params;
  if (!isSectionKey(section)) return NextResponse.json({ error: 'Unknown section' }, { status: 404 });
  try {
    return NextResponse.json({ ok: true, data: await resetSection(section) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
