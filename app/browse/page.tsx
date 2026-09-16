import React from 'react';
import { Metadata } from 'next';
import { getGenres, getSeriesCatalog } from '@/lib/api';
import BrowseScreen from '@/components/BrowseScreen';
import './browse.css';

export const metadata: Metadata = {
  title: 'Browse Series | VoraToon',
  description: 'Jelajah dan cari komik manga, manhwa, dan manhua bahasa Indonesia terlengkap dengan filter genre, status, dan tipe di VoraToon.',
};

export const dynamic = 'force-dynamic';

interface BrowsePageProps {
  searchParams: {
    page?: string;
    format?: string;
    type?: string;
    status?: string;
    genreIds?: string;
    title?: string;
    sort?: string;
    sortOrder?: string;
    minimumChapters?: string;
  };
}

export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const page = Number(searchParams.page) || 1;
  const format = searchParams.format;
  const type = searchParams.type;
  const status = searchParams.status;
  const genreIds = searchParams.genreIds;
  const title = searchParams.title;
  const sort = searchParams.sort || 'latest';
  const sortOrder = searchParams.sortOrder || 'desc';
  const minimumChapters = searchParams.minimumChapters;

  const [genres, catalogRes] = await Promise.all([
    getGenres(),
    getSeriesCatalog({
      page,
      take: 24,
      format,
      type,
      status,
      genreIds,
      title,
      sort,
      sortOrder,
      minimumChapters,
    }),
  ]);

  const seriesList = catalogRes.data || [];
  const meta = catalogRes.meta || { total: 0, page: 1, lastPage: 1 };

  return (
    <BrowseScreen
      initialSeries={seriesList}
      genres={genres}
      meta={meta}
    />
  );
}
