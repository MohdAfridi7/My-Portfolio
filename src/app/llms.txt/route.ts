import { getSite } from '@/lib/content';
import { buildLlmsTxt } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  return new Response(buildLlmsTxt(await getSite(), false), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' },
  });
}
