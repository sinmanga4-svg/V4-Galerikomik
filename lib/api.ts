import { Series, SeriesListResponse, Genre, Chapter } from './types';

const DIRECT_BASE = 'https://api.voratoon.com';

function getBaseUrl(): string {
  if (typeof window === 'undefined') {
    return DIRECT_BASE;
  }
  return '/api/voratoon';
}

export async function fetchFromVoratoon<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const base = getBaseUrl();
  const url = `${base}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const res = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers: {
      'Accept': 'application/json, text/plain, */*',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      ...(options?.headers || {}),
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch from ${endpoint}: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

/**
 * Mengambil daftar komik featured / banner untuk carousel utama
 */
export async function getBanners(): Promise<Series[]> {
  try {
    const data = await fetchFromVoratoon<any>('/series?preset=banner&includeMeta=true');
    return Array.isArray(data) ? data : data.data || [];
  } catch (error) {
    console.error('Error fetching banners:', error);
    return [];
  }
}

/**
 * Mengambil komik update terbaru dengan chapter terkini
 */
export async function getLatestUpdates(page = 1, take = 18): Promise<SeriesListResponse> {
  try {
    return await fetchFromVoratoon<SeriesListResponse>(
      `/series?take=${take}&page=${page}&sort=latest&sortOrder=desc&includeMeta=true&takeChapter=1`
    );
  } catch (error) {
    console.error('Error fetching latest updates:', error);
    return { status: 500, data: [], meta: { total: 0, page, lastPage: 1 } };
  }
}

/**
 * Mengambil komik update terbaru dengan chapter terkini (untuk Update Series Card)
 */
export async function getUpdatesWithChapters(page = 1, take = 30, takeChapter = 4): Promise<SeriesListResponse> {
  try {
    return await fetchFromVoratoon<SeriesListResponse>(
      `/series?preset=rilisan_terbaru&take=${take}&page=${page}&includeMeta=true&takeChapter=${takeChapter}`
    );
  } catch (error) {
    console.error('Error fetching updates with chapters:', error);
    return { status: 500, data: [], meta: { total: 0, page, lastPage: 1 } };
  }
}

/**
 * Mengambil komik rilis baru (New Series)
 */
export async function getNewSeries(take = 12): Promise<Series[]> {
  try {
    const res = await fetchFromVoratoon<SeriesListResponse>(
      `/series?take=${take}&page=1&sort=createdAt&sortOrder=desc&includeMeta=true&takeChapter=1`
    );
    return res.data || [];
  } catch (error) {
    console.error('Error fetching new series:', error);
    return [];
  }
}

/**
 * Mengambil ranking komik terpopuler
 */
export async function getRankings(period: 'daily' | 'weekly' | 'monthly' = 'monthly', take = 20): Promise<Series[]> {
  try {
    const fetchTake = Math.max(take * 3, 60);
    const res = await fetchFromVoratoon<SeriesListResponse>(
      `/series?take=${fetchTake}&page=1&sort=views&sortOrder=desc&includeMeta=true&takeChapter=1`
    );
    const items = res.data || [];

    if (period === 'daily') {
      return [...items]
        .sort((a, b) => (Number((b as any).dataMetadata?.dailyViews) || 0) - (Number((a as any).dataMetadata?.dailyViews) || 0))
        .slice(0, take);
    } else if (period === 'weekly') {
      return [...items]
        .sort((a, b) => (Number((b as any).dataMetadata?.weeklyViews) || 0) - (Number((a as any).dataMetadata?.weeklyViews) || 0))
        .slice(0, take);
    } else {
      return [...items]
        .sort((a, b) => {
          const bVal = Number((b as any).dataMetadata?.monthlyViews) || Number((b as any).metadata?.views?.analytics) || 0;
          const aVal = Number((a as any).dataMetadata?.monthlyViews) || Number((a as any).metadata?.views?.analytics) || 0;
          return bVal - aVal;
        })
        .slice(0, take);
    }
  } catch (error) {
    console.error('Error fetching rankings:', error);
    return [];
  }
}

/**
 * Mengambil komik terpopuler hari ini (Popular Today) untuk slider home 2 baris
 */
export async function getPopularToday(take = 12): Promise<Series[]> {
  try {
    const res = await fetchFromVoratoon<SeriesListResponse>(
      `/series?sort=dailyViews&sortOrder=desc&take=${take}&page=1&includeMeta=true`
    );
    return res.data || [];
  } catch (error) {
    console.error('Error fetching popular today:', error);
    return [];
  }
}

/**
 * Mengambil daftar pengumuman (Announcements)
 */
export async function getAnnouncements(take = 3): Promise<any[]> {
  try {
    const res = await fetchFromVoratoon<any>(`/announcements?take=${take}&page=1`);
    return Array.isArray(res) ? res : res.data || [];
  } catch (error) {
    console.error('Error fetching announcements:', error);
    return [];
  }
}

/**
 * Mengambil komik yang sudah tamat (completed)
 */
export async function getCompletedSeries(page = 1, take = 18): Promise<SeriesListResponse> {
  try {
    return await fetchFromVoratoon<SeriesListResponse>(
      `/series?take=${take}&page=${page}&sort=latest&sortOrder=desc&includeMeta=true&takeChapter=1&status=completed`
    );
  } catch (error) {
    console.error('Error fetching completed series:', error);
    return { status: 500, data: [], meta: { total: 0, page, lastPage: 1 } };
  }
}


/**
 * Mengambil daftar genre (48 genre)
 */
export async function getGenres(): Promise<Genre[]> {
  try {
    const res = await fetchFromVoratoon<any>('/genres');
    return Array.isArray(res) ? res : res.data || [];
  } catch (error) {
    console.error('Error fetching genres:', error);
    return [];
  }
}

/**
 * Filter & cari komik (Katalog / Browse)
 */
export async function getSeriesCatalog(params: {
  page?: number;
  take?: number;
  format?: string;
  type?: string;
  status?: string;
  genreIds?: number | string;
  title?: string;
  sort?: string;
  sortOrder?: string;
  minimumChapters?: number | string;
}): Promise<SeriesListResponse> {
  try {
    const query = new URLSearchParams();
    query.set('page', String(params.page || 1));
    query.set('take', String(params.take || 24));
    query.set('includeMeta', 'true');
    query.set('takeChapter', '1');

    if (params.sort) query.set('sort', params.sort);
    else query.set('sort', 'latest');

    if (params.sortOrder) query.set('sortOrder', params.sortOrder);
    else query.set('sortOrder', 'desc');

    if (params.format && params.format !== 'all') query.set('format', params.format);
    if (params.type && params.type !== 'all') query.set('type', params.type);
    if (params.status && params.status !== 'all') query.set('status', params.status);
    if (params.genreIds && params.genreIds !== 'all') query.set('genreIds', String(params.genreIds));
    if (params.title && params.title.trim()) query.set('title', params.title.trim());
    if (params.minimumChapters && Number(params.minimumChapters) > 0) {
      query.set('minimumChapters', String(params.minimumChapters));
    }

    return await fetchFromVoratoon<SeriesListResponse>(`/series?${query.toString()}`);
  } catch (error) {
    console.error('Error in getSeriesCatalog:', error);
    return { status: 500, data: [], meta: { total: 0, page: 1, lastPage: 1 } };
  }
}

/**
 * Mengambil detail komik berdasarkan slug beserta seluruh chapternya
 */
export async function getSeriesDetailWithChapters(slug: string, takeChapter = 3000): Promise<{
  series: Series | null;
  chapters: Chapter[];
}> {
  try {
    // 1. Ambil info series detail
    const seriesRes = await fetchFromVoratoon<any>(`/series?slug=${encodeURIComponent(slug)}&takeChapter=1`);
    const seriesList = Array.isArray(seriesRes) ? seriesRes : seriesRes.data || [];
    let series = seriesList[0] || null;

    if (!series) {
      // Fallback ke endpoint detail standar
      const detailRes = await fetchFromVoratoon<any>(`/series/${encodeURIComponent(slug)}`);
      series = detailRes.data || detailRes;
    }

    // 2. Ambil chapters dari endpoint /series/${slug}/chapters agar mendapatkan data views lengkap per chapter!
    let chapters: Chapter[] = [];
    try {
      const chRes = await fetchFromVoratoon<any>(`/series/${encodeURIComponent(slug)}/chapters?take=${takeChapter}`);
      const rawChapters = Array.isArray(chRes) ? chRes : chRes.data || [];
      chapters = rawChapters.map((ch: any) => ({
        ...ch,
        chapterIndex: ch.chapterIndex ?? ch.data?.index ?? ch.data?.slug ?? '1',
      }));
    } catch (chErr) {
      console.error(`Error fetching chapters endpoint for ${slug}:`, chErr);
    }

    // Fallback jika endpoint /chapters kosong
    if (chapters.length === 0 && series?.chapters) {
      chapters = series.chapters.map((ch: any) => ({
        ...ch,
        chapterIndex: ch.chapterIndex ?? ch.data?.index ?? ch.data?.slug ?? '1',
      }));
    }

    return { series, chapters };
  } catch (error) {
    console.error(`Error fetching series detail for ${slug}:`, error);
    return { series: null, chapters: [] };
  }
}

/**
 * Mengambil detail chapter tertentu beserta seluruh daftar gambar komiknya
 */
export async function getChapterDetail(
  slug: string,
  chapterIndex: string | number
): Promise<Chapter | null> {
  try {
    const res = await fetchFromVoratoon<any>(
      `/series/${encodeURIComponent(slug)}/chapters/${encodeURIComponent(String(chapterIndex))}`
    );
    const chapterData = res?.data || res;
    if (chapterData) {
      chapterData.chapterIndex = chapterData.chapterIndex ?? chapterData.data?.index ?? chapterIndex;
    }
    return chapterData || null;
  } catch (error) {
    console.error(`Error fetching chapter detail for ${slug} ch ${chapterIndex}:`, error);
    return null;
  }
}
