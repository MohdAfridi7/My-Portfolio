import { NextResponse, type NextRequest } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { collectAssetUrls, deleteFromCloudinary, parseCloudinaryUrl, uploadToCloudinary } from '@/lib/cloudinary';
import { getPortfolio } from '@/lib/content';

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX = 8 * 1024 * 1024;

/** Upload a resume PDF (→ Cloudinary raw) or an image (→ Cloudinary image). */
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'No file' }, { status: 400 });
  const isPdf = file.type === 'application/pdf';
  if (!isPdf && !IMAGE_TYPES.has(file.type)) return NextResponse.json({ error: 'Only PDF, PNG, JPG or WebP allowed' }, { status: 415 });
  if (file.size > MAX) return NextResponse.json({ error: 'File too large (max 8 MB)' }, { status: 413 });
  try {
    const { url, publicId } = await uploadToCloudinary(file, isPdf ? 'raw' : 'image');
    return NextResponse.json({ ok: true, url, publicId });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

/**
 * Deletes a file that was uploaded but never saved (e.g. replaced again before pressing Save).
 * Files that are still referenced by saved content are refused — those are removed automatically on Save.
 */
export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { url } = (await req.json().catch(() => ({}))) as { url?: string };
  if (!url || !parseCloudinaryUrl(url)) return NextResponse.json({ error: 'Not a managed Cloudinary file' }, { status: 400 });
  if (collectAssetUrls(await getPortfolio()).has(url)) return NextResponse.json({ error: 'File is in use' }, { status: 409 });
  try {
    await deleteFromCloudinary(url);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
