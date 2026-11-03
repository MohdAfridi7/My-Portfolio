import type { MetadataRoute } from 'next';
import { getSite } from '@/lib/content';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

/** AI / answer-engine crawlers. Admin → SEO → "AI crawlers" allows or blocks all of them. */
const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'DuckAssistBot',
  'MistralAI-User',
  'cohere-ai',
  'Meta-ExternalAgent',
  'CCBot',
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const d = await getSite();
  const url = siteUrl(d);
  const PRIVATE = ['/admin', '/api/'];

  if (d.seo.robots.indexing === 'noindex') {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  const aiAllowed = d.seo.robots.aiCrawlers !== 'block';
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      aiAllowed ? { userAgent: AI_BOTS, allow: ['/', '/llms.txt', '/llms-full.txt'], disallow: PRIVATE } : { userAgent: AI_BOTS, disallow: '/' },
    ],
    sitemap: `${url}/sitemap.xml`,
    host: url,
  };
}
