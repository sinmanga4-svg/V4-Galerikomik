import { MetadataRoute } from 'next';
import { getLatestUpdates } from '@/lib/api';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://voratoon.web.id';

  // 1. Halaman Statis Utama
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/updates`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/browse`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/ranking`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/library`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ];

  // 2. Halaman Dinamis Seri Komik
  try {
    const res = await getLatestUpdates(1, 100);
    const seriesList = res.data || [];

    const dynamicRoutes: MetadataRoute.Sitemap = seriesList.map((item) => {
      const slug = item.data?.slug || String(item.id);
      const updatedAt = item.updatedAt || item.createdAt;


      return {
        url: `${baseUrl}/series/${encodeURIComponent(slug)}`,
        lastModified: updatedAt ? new Date(updatedAt) : new Date(),
        changeFrequency: 'daily',
        priority: 0.8,
      };
    });

    return [...staticRoutes, ...dynamicRoutes];
  } catch (error) {
    console.error('Sitemap dynamic series generation error:', error);
    return staticRoutes;
  }
}
