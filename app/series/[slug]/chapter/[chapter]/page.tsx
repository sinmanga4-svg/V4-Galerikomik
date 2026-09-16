import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getSeriesDetailWithChapters, getChapterDetail } from '@/lib/api';
import ChapterReader from '@/components/ChapterReader';

interface ChapterPageProps {
  params: {
    slug: string;
    chapter: string;
  };
}

export async function generateMetadata({ params }: ChapterPageProps): Promise<Metadata> {
  const { slug, chapter } = params;
  const { series } = await getSeriesDetailWithChapters(slug);
  const title = series?.data?.title || 'Komik';
  return {
    title: `Baca ${title} Chapter ${decodeURIComponent(chapter)} Bahasa Indonesia - VoraToon`,
    description: `Baca komik ${title} Chapter ${decodeURIComponent(chapter)} bahasa Indonesia secara gratis dan lancar di VoraToon.`,
  };
}

export const dynamic = 'force-dynamic';

export default async function ChapterPage({ params }: ChapterPageProps) {
  const { slug, chapter } = params;
  const decodedChapter = decodeURIComponent(chapter);
  const { series, chapters } = await getSeriesDetailWithChapters(slug);

  if (!series) {
    notFound();
  }

  // Find target chapter in list
  let targetChapter = chapters.find(
    (c) => String(c.chapterIndex ?? c.data?.index).trim() === decodedChapter.trim()
  );

  if (!targetChapter) {
    const targetNum = parseFloat(decodedChapter);
    targetChapter = chapters.find(
      (c) => parseFloat(String(c.chapterIndex ?? c.data?.index)) === targetNum
    );
  }

  const targetIndex = targetChapter ? String(targetChapter.chapterIndex ?? targetChapter.data?.index ?? decodedChapter) : decodedChapter;

  // Fetch full chapter detail containing the comic images array
  const detailedChapter = await getChapterDetail(slug, targetIndex);

  const currentChapter = detailedChapter
    ? {
        ...targetChapter,
        ...detailedChapter,
        chapterIndex: detailedChapter.chapterIndex ?? targetChapter?.chapterIndex ?? targetIndex,
        data: { ...targetChapter?.data, ...detailedChapter.data },
      }
    : targetChapter;

  if (!currentChapter) {
    notFound();
  }

  return (
    <ChapterReader
      series={series}
      currentChapter={currentChapter}
      allChapters={chapters}
    />
  );
}
