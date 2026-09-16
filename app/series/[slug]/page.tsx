import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getSeriesDetailWithChapters } from '@/lib/api';
import SeriesDetailScreen from '@/components/SeriesDetailScreen';

interface SeriesDetailPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: SeriesDetailPageProps): Promise<Metadata> {
  const { slug } = params;
  const { series } = await getSeriesDetailWithChapters(slug);

  if (!series || !series.data) {
    return {
      title: 'Komik Tidak Ditemukan - VoraToon',
    };
  }

  const data = series.data;
  const title = data.title || 'Komik';
  const synopsis = data.synopsis
    ? data.synopsis.slice(0, 160).trim() + '...'
    : `Baca komik ${title} bahasa Indonesia secara lengkap dan gratis di VoraToon.`;
  const cover = data.coverImage || '/logo/Logo Drak VT 1.png';
  const format = (data.format || 'Manga').toUpperCase();

  return {
    title: `${title} Bahasa Indonesia - ${format}`,
    description: synopsis,
    openGraph: {
      title: `${title} Bahasa Indonesia | VoraToon`,
      description: synopsis,
      url: `/series/${encodeURIComponent(slug)}`,
      images: [
        {
          url: cover,
          alt: title,
        },
      ],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} Bahasa Indonesia | VoraToon`,
      description: synopsis,
      images: [cover],
    },
    other: {
      thumbnail: cover,
    },
  };
}

export const dynamic = 'force-dynamic';

export default async function SeriesDetailPage({ params }: SeriesDetailPageProps) {


  const { slug } = params;
  const { series, chapters } = await getSeriesDetailWithChapters(slug);

  if (!series) {
    notFound();
  }

  const data = series.data || {};
  const title = data.title || 'Untitled';
  const bgImg = data.backgroundImage || data.coverImage;
  const rating = data.rating ? Number(data.rating).toFixed(1) : '8.5';
  const genres = data.genres || [];
  const format = (data.format || 'manga').toUpperCase();
  const status = data.status === 'completed' ? 'Tamat' : 'Ongoing';

  // Find first chapter and latest chapter
  const sortedChapters = [...chapters].sort((a, b) => {
    const aVal = a.chapterIndex ?? a.data?.index ?? 0;
    const bVal = b.chapterIndex ?? b.data?.index ?? 0;
    return (parseFloat(String(aVal)) || 0) - (parseFloat(String(bVal)) || 0);
  });
  const firstChapter = String(sortedChapters[0]?.chapterIndex ?? sortedChapters[0]?.data?.index ?? '1');
  const latestChapter = String(sortedChapters[sortedChapters.length - 1]?.chapterIndex ?? sortedChapters[sortedChapters.length - 1]?.data?.index ?? firstChapter);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://voratoon.web.id';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ComicSeries',
    name: title,
    description: data.synopsis || `Komik ${title} bahasa Indonesia di VoraToon`,
    image: data.coverImage,
    thumbnailUrl: data.coverImage,
    url: `${siteUrl}/series/${encodeURIComponent(slug)}`,
    author: data.author ? { '@type': 'Person', name: data.author } : undefined,
    genre: genres.map((g: any) => g.data?.name).filter(Boolean),
    inLanguage: 'id',
    aggregateRating: data.rating
      ? {
          '@type': 'AggregateRating',
          ratingValue: rating,
          bestRating: '10',
          worstRating: '1',
          ratingCount: '150',
        }
      : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SeriesDetailScreen series={series} chapters={chapters} slug={slug} />
    </>
  );
}


