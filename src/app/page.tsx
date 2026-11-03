import { getLastModified, getSite } from '@/lib/content';
import { buildJsonLd, jsonLdString } from '@/lib/seo';
import ClientApp from './ClientApp';
import SeoContent from './SeoContent';

// Content lives in MongoDB and is edited from /admin, so render fresh on every request.
export const dynamic = 'force-dynamic';

export default async function Page() {
  const [data, lastModified] = await Promise.all([getSite(), getLastModified()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(buildJsonLd(data, lastModified)) }} />
      <ClientApp data={data} />
      <SeoContent data={data} />
    </>
  );
}
