import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { getSite } from '@/lib/content';
import { siteUrl } from '@/lib/seo';
import './globals.css';

// Everything below is driven from Admin → SEO, so it must be rendered per request.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const d = await getSite();
  const { seo, profile } = d;
  const url = siteUrl(d);
  const shareTitle = seo.social.ogTitle || seo.title;
  const shareDescription = seo.social.ogDescription || seo.description;
  const noindex = seo.robots.indexing === 'noindex';
  const nofollow = seo.robots.followLinks === 'nofollow';
  const other: Record<string, string> = {};
  if (seo.verification.bing) other['msvalidate.01'] = seo.verification.bing;
  if (seo.person.country) other['geo.region'] = seo.person.country;
  const place = [seo.person.city, seo.person.region].filter(Boolean).join(', ');
  if (place) other['geo.placename'] = place;

  return {
    metadataBase: new URL(url),
    title: { absolute: seo.title },
    description: seo.description,
    applicationName: seo.siteName,
    keywords: seo.keywords,
    authors: [{ name: seo.author || profile.fullName, url }],
    creator: seo.author || profile.fullName,
    publisher: seo.author || profile.fullName,
    alternates: { canonical: '/' },
    robots: {
      index: !noindex,
      follow: !nofollow,
      googleBot: { index: !noindex, follow: !nofollow, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: seo.siteName,
      locale: seo.locale,
      title: shareTitle,
      description: shareDescription,
      images: seo.social.ogImage ? [{ url: seo.social.ogImage, width: 1200, height: 630, alt: seo.social.ogImageAlt || shareTitle }] : undefined,
    },
    twitter: {
      card: seo.social.twitterCard === 'summary' ? 'summary' : 'summary_large_image',
      title: shareTitle,
      description: shareDescription,
      site: seo.social.twitterHandle || undefined,
      creator: seo.social.twitterHandle || undefined,
      images: seo.social.ogImage ? [seo.social.ogImage] : undefined,
    },
    verification: {
      google: seo.verification.google || undefined,
      yandex: seo.verification.yandex || undefined,
    },
    formatDetection: { email: false, address: false, telephone: false },
    icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
    category: 'technology',
    other,
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#07070a',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { seo } = await getSite();
  const ga = /^G-[A-Z0-9]{4,}$/.test(seo.analytics.googleAnalyticsId.trim()) ? seo.analytics.googleAnalyticsId.trim() : '';
  return (
    <html lang={seo.language || 'en'}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        {ga && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}</Script>
          </>
        )}
      </body>
    </html>
  );
}
