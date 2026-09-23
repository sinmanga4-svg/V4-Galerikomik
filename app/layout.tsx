import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import MobileBottomNav from '@/components/MobileBottomNav';
import Footer from '@/components/Footer';
import { ThemeProvider } from '@/components/ThemeProvider';
import { RateLimitProvider } from '@/components/RateLimitProvider';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://voratoon.web.id';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  referrer: 'no-referrer',
  title: {
    default: 'Voratoon - Baca Komik, Novel & Nonton Anime Sub Indo',
    template: '%s | VoraToon',
  },
  description:
    'Voratoon adalah situs baca manga, manhwa, manhua, dan novel serta nonton anime subtitle Indonesia dengan koleksi yang rutin diperbarui.',
  keywords: [
    'voratoon',
    'voratoon id',
    'baca komik',
    'manga indonesia',
    'baca manga',
    'manhwa sub indo',
    'manhwa bahasa indonesia',
    'manhua indo',
    'webtoon indonesia',
    'komik online gratis',
    'nonton anime sub indo',
  ],
  authors: [{ name: 'VoraToon', url: SITE_URL }],
  creator: 'VoraToon',
  publisher: 'VoraToon',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    siteName: 'VoraToon',
    title: 'Voratoon - Baca Komik, Novel & Nonton Anime Sub Indo',
    description:
      'Voratoon adalah situs baca manga, manhwa, manhua, dan novel serta nonton anime subtitle Indonesia dengan koleksi yang rutin diperbarui.',
    images: [
      {
        url: '/og-banner.jpg',
        width: 1200,
        height: 675,
        type: 'image/jpeg',
        alt: 'Voratoon - Baca Komik, Novel & Nonton Anime Sub Indo',
      },
      {
        url: '/og-thumb.jpg',
        width: 1024,
        height: 1024,
        type: 'image/jpeg',
        alt: 'Voratoon Thumbnail',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Voratoon - Baca Komik, Novel & Nonton Anime Sub Indo',
    description:
      'Voratoon adalah situs baca manga, manhwa, manhua, dan novel serta nonton anime subtitle Indonesia dengan koleksi yang rutin diperbarui.',
    images: ['/og-banner.jpg'],
  },
  alternates: {
    canonical: '/',
  },
};


export const viewport: Viewport = {
  themeColor: '#ff7f00',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <head>
        <meta name="referrer" content="no-referrer" />
        <link rel="icon" href="/logo/galerikomik-icon-512.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo/galerikomik-icon-512.png" />
        <meta name="thumbnail" content={`${SITE_URL}/og-thumb.jpg`} />
        <link rel="image_src" href={`${SITE_URL}/og-thumb.jpg`} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'WebSite',
                  '@id': `${SITE_URL}/#website`,
                  url: SITE_URL,
                  name: 'VoraToon',
                  alternateName: ['Voratoon', 'Voratoon ID', 'Voratoon Web'],
                  description:
                    'Voratoon adalah situs baca manga, manhwa, manhua, dan novel serta nonton anime subtitle Indonesia dengan koleksi yang rutin diperbarui.',
                  inLanguage: 'id-ID',
                  image: `${SITE_URL}/og-banner.jpg`,
                  thumbnailUrl: `${SITE_URL}/og-thumb.jpg`,
                  publisher: {
                    '@type': 'Organization',
                    '@id': `${SITE_URL}/#organization`,
                    name: 'VoraToon',
                    url: SITE_URL,
                    logo: {
                      '@type': 'ImageObject',
                      url: `${SITE_URL}/logo/voratoon-icon-512.png`,
                      width: 512,
                      height: 512,
                    },
                  },
                  potentialAction: {
                    '@type': 'SearchAction',
                    target: {
                      '@type': 'EntryPoint',
                      urlTemplate: `${SITE_URL}/browse?search={search_term_string}`,
                    },
                    'query-input': 'required name=search_term_string',
                  },
                },
                {
                  '@type': 'WebPage',
                  '@id': `${SITE_URL}/#webpage`,
                  url: SITE_URL,
                  name: 'Voratoon - Baca Komik, Novel & Nonton Anime Sub Indo',
                  isPartOf: { '@id': `${SITE_URL}/#website` },
                  primaryImageOfPage: {
                    '@type': 'ImageObject',
                    '@id': `${SITE_URL}/#primaryimage`,
                    url: `${SITE_URL}/og-thumb.jpg`,
                    width: 1024,
                    height: 1024,
                  },
                  image: {
                    '@id': `${SITE_URL}/#primaryimage`,
                  },
                  thumbnailUrl: `${SITE_URL}/og-thumb.jpg`,
                  description:
                    'Voratoon adalah situs baca manga, manhwa, manhua, dan novel serta nonton anime subtitle Indonesia dengan koleksi yang rutin diperbarui.',
                },
              ],
            }),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var savedTheme = localStorage.getItem('voratoon-theme');
                if (savedTheme === 'light') {
                  document.documentElement.setAttribute('data-theme', 'light');
                } else {
                  document.documentElement.setAttribute('data-theme', 'dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>

      <body>
        <RateLimitProvider>
          <ThemeProvider>
            <Navbar />
            <main className="main-content">{children}</main>
            <MobileBottomNav />
            <Footer />
          </ThemeProvider>
        </RateLimitProvider>
      </body>
    </html>
  );
}
