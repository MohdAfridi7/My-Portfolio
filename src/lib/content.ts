import { cache } from 'react';
import { defaultPortfolio, type PortfolioData, type PortfolioKey } from '@/data/portfolio';
import { SCHEMA, SECTION_KEYS, finalize, sanitize } from './schema';
import { getDb } from './mongodb';
import { collectAssetUrls, deleteFromCloudinary } from './cloudinary';

type SectionDoc = { _id: string; data: unknown; updatedAt: Date };

/** Whole site content: database values layered over the built-in defaults. Never throws. */
export async function getPortfolio(): Promise<PortfolioData> {
  const out: PortfolioData = structuredClone(defaultPortfolio);
  try {
    const db = await getDb();
    if (!db) return out;
    const docs = await db.collection<SectionDoc>('portfolio').find({}).toArray();
    for (const d of docs) {
      const key = d._id as PortfolioKey;
      if (!SECTION_KEYS.includes(key)) continue;
      // Re-sanitise on read so even hand-edited documents can't break the UI.
      (out as Record<string, unknown>)[key] = finalize(key, sanitize(SCHEMA[key].field, d.data));
    }
  } catch (e) {
    console.error('[portfolio] database read failed, serving defaults:', e);
  }
  return out;
}

/**
 * After a change, deletes from Cloudinary every file that was referenced before but is not referenced anywhere now
 * (replaced image, removed project, reset section…). Files still used by another section are kept.
 */
async function cleanupRemovedAssets(before: PortfolioData, after: PortfolioData) {
  const still = collectAssetUrls(after);
  const removed = [...collectAssetUrls(before)].filter((u) => !still.has(u));
  const results = await Promise.allSettled(removed.map((u) => deleteFromCloudinary(u)));
  results.forEach((r, i) => r.status === 'rejected' && console.error('[cloudinary] could not delete', removed[i], r.reason));
}

export async function saveSection(key: PortfolioKey, raw: unknown) {
  const db = await getDb();
  if (!db) throw new Error('MONGODB_URI is not configured');
  const data = finalize(key, sanitize(SCHEMA[key].field, raw));
  const before = await getPortfolio();
  await db.collection<SectionDoc>('portfolio').updateOne({ _id: key }, { $set: { data, updatedAt: new Date() } }, { upsert: true });
  await cleanupRemovedAssets(before, { ...before, [key]: data } as PortfolioData);
  return data;
}

export async function resetSection(key: PortfolioKey) {
  const db = await getDb();
  if (!db) throw new Error('MONGODB_URI is not configured');
  const before = await getPortfolio();
  await db.collection<SectionDoc>('portfolio').deleteOne({ _id: key });
  await cleanupRemovedAssets(before, { ...before, [key]: defaultPortfolio[key] } as PortfolioData);
  return defaultPortfolio[key];
}

/** Most recent edit time (for sitemap <lastmod>). */
export async function getLastModified(): Promise<Date> {
  try {
    const db = await getDb();
    const doc = db ? await db.collection<SectionDoc>('portfolio').find({}).sort({ updatedAt: -1 }).limit(1).next() : null;
    if (doc?.updatedAt) return doc.updatedAt;
  } catch {
    /* fall through */
  }
  return new Date();
}

export const isSectionKey = (k: string): k is PortfolioKey => (SECTION_KEYS as string[]).includes(k);

/** Per-request memoised read, so layout metadata and the page share one database round-trip. */
export const getSite = cache(getPortfolio);
