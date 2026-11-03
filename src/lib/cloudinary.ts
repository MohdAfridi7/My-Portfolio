import { createHash, randomBytes } from 'node:crypto';

/** Everything this app uploads lives under this Cloudinary folder, and only this folder is ever deleted from. */
export const CLOUDINARY_FOLDER = 'portfolio';

type Kind = 'image' | 'raw';

function config() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in .env.local');
  }
  return { cloud, key, secret };
}

export const cloudinaryConfigured = () => Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

/** Cloudinary signature: sha1 of the sorted "k=v&k=v" params (without file / api_key / resource_type) + api secret. */
function sign(params: Record<string, string>, secret: string) {
  const base = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return createHash('sha1').update(base + secret).digest('hex');
}

async function cloudinaryError(res: Response) {
  const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
  return body?.error?.message || `Cloudinary error (${res.status})`;
}

/** Uploads an image (resource_type image) or a PDF (resource_type raw). Returns the public https URL. */
export async function uploadToCloudinary(file: File, kind: Kind): Promise<{ url: string; publicId: string }> {
  const { cloud, key, secret } = config();
  const id = randomBytes(9).toString('base64url').replace(/[^\w-]/g, 'x');
  // raw files keep their extension inside the public_id so they are served with the right type
  const publicId = kind === 'raw' ? `${CLOUDINARY_FOLDER}/resume/${id}.pdf` : `${CLOUDINARY_FOLDER}/images/${id}`;
  const timestamp = String(Math.floor(Date.now() / 1000));

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', key);
  form.append('timestamp', timestamp);
  form.append('public_id', publicId);
  form.append('signature', sign({ public_id: publicId, timestamp }, secret));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${kind}/upload`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(await cloudinaryError(res));
  const out = (await res.json()) as { secure_url: string; public_id: string };
  return { url: out.secure_url, publicId: out.public_id };
}

/**
 * Parses a Cloudinary delivery URL that belongs to OUR cloud and OUR folder.
 * Returns null for anything else (local /assets files, other clouds, other folders) so it is never deleted.
 */
export function parseCloudinaryUrl(url: unknown): { kind: Kind; publicId: string } | null {
  if (typeof url !== 'string') return null;
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloud) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.hostname !== 'res.cloudinary.com') return null;
  const parts = u.pathname.split('/').filter(Boolean); // [cloud, image|raw, upload, ...transforms, vNNN, ...publicId]
  if (parts[0] !== cloud || parts[2] !== 'upload') return null;
  const kind = parts[1];
  if (kind !== 'image' && kind !== 'raw') return null;
  const folderAt = parts.indexOf(CLOUDINARY_FOLDER, 3);
  if (folderAt === -1) return null;
  let publicId = decodeURIComponent(parts.slice(folderAt).join('/'));
  if (kind === 'image') publicId = publicId.replace(/\.[a-z0-9]{2,5}$/i, ''); // images: public_id has no extension
  if (!publicId.startsWith(`${CLOUDINARY_FOLDER}/`) || publicId.includes('..')) return null;
  return { kind, publicId };
}

/** Deletes one asset (by URL) from Cloudinary. Returns true if it was ours and is now gone. */
export async function deleteFromCloudinary(url: string): Promise<boolean> {
  const parsed = parseCloudinaryUrl(url);
  if (!parsed) return false;
  const { cloud, key, secret } = config();
  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = { invalidate: 'true', public_id: parsed.publicId, timestamp };
  const body = new URLSearchParams({ ...params, api_key: key, signature: sign(params, secret) });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${parsed.kind}/destroy`, { method: 'POST', body });
  if (!res.ok) throw new Error(await cloudinaryError(res));
  const out = (await res.json()) as { result?: string };
  return out.result === 'ok' || out.result === 'not found';
}

/** Every Cloudinary URL (ours) found anywhere inside a value. */
export function collectAssetUrls(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === 'string') {
    if (value.startsWith('https://res.cloudinary.com/') && parseCloudinaryUrl(value)) out.add(value);
  } else if (Array.isArray(value)) {
    for (const v of value) collectAssetUrls(v, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectAssetUrls(v, out);
  }
  return out;
}
