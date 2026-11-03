import type { MetadataRoute } from 'next';
import { getLastModified, getSite } from '@/lib/content';
import { absoluteUrl, siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await getSite();
  if (d.seo.robots.indexing === 'noindex') return [];
  const images = [d.seo.social.ogImage, d.profile.portrait.src, ...d.projects.map((p) => p.image ?? '')].filter(Boolean).map((i) => absoluteUrl(d, i));
  return [
    {
      url: siteUrl(d),
      lastModified: await getLastModified(),
      changeFrequency: 'monthly',
      priority: 1,
      images: [...new Set(images)],
    },
  ];
}
