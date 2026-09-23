import { Series, SeriesListResponse, Genre, Chapter } from './types';

const DIRECT_BASE = 'https://www.sankavollerei.web.id/comic/shinigami';

function getBaseUrl(): string {
  if (typeof window === 'undefined') {
    return DIRECT_BASE;
  }
  return '/api/shinigami';
}

export async function fetchFromShinigami<T>(endpoint: string, options?: RequestInit): Promise<T> {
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
 * Helper to normalize raw Shinigami Manga item into frontend Series model
 */
export function normalizeManga(item: any): Series {
  const mangaId = item.manga_id || String(item.id || '');
  const title = item.title || 'Untitled';
  const slug = mangaId; // Use manga_id as canonical slug for direct route loading
  const cover = item.cover || item.cover_portrait || item.background_image || item.chara_image || '/logo/galerikomik-icon-512.png';
  const synopsis = item.description || item.synopsis || '';
  const rating = item.rating ? Number(item.rating) : 0;
  const views = Number(item.views) || 0;
  const bookmarks = Number(item.bookmarks) || 0;

  // Normalize genres
  let genres: Genre[] = [];
  if (Array.isArray(item.genres)) {
    genres = item.genres.map((g: any) => ({
      id: g.id || g.slug || g.name,
      name: g.name || String(g),
      slug: g.slug || String(g).toLowerCase().replace(/\s+/g, '-'),
      data: { name: g.name || String(g) },
    }));
  }

  // Normalize format
  let format = 'manhwa';
  if (typeof item.format === 'string') {
    format = item.format.toLowerCase();
  } else if (Array.isArray(item.format) && item.format.length > 0) {
    format = (item.format[0].name || item.format[0].slug || 'manhwa').toLowerCase();
  }

  // Normalize authors
  let author = '';
  if (Array.isArray(item.authors) && item.authors.length > 0) {
    author = item.authors.map((a: any) => a.name || a).join(', ');
  } else if (typeof item.authors === 'string') {
    author = item.authors;
  }

  // Normalize latest chapter
  let latestChapterNum = item.latest_chapter;
  let latestChapterId = item.latest_chapter_id;
  if (typeof item.latest_chapter === 'object' && item.latest_chapter !== null) {
    latestChapterNum = item.latest_chapter.chapter_number;
    latestChapterId = item.latest_chapter.chapter_id;
  }

  const chapters: Chapter[] = [];
  if (latestChapterNum) {
    chapters.push({
      id: latestChapterId || 1,
      chapter_id: latestChapterId,
      chapter_number: latestChapterNum,
      chapterIndex: latestChapterNum,
      title: `Chapter ${latestChapterNum}`,
      release_date: item.latest_chapter_time || item.updated_at,
      data: {
        index: latestChapterNum,
        title: `Chapter ${latestChapterNum}`,
        thumbnail: item.thumbnail || cover,
      },
    });
  }

  return {
    id: mangaId,
    manga_id: mangaId,
    createdAt: item.created_at || new Date().toISOString(),
    updatedAt: item.updated_at || item.latest_chapter_time || new Date().toISOString(),
    isDraft: false,
    data: {
      title,
      nativeTitle: item.alternative_title || '',
      slug,
      manga_id: mangaId,
      coverImage: cover,
      cover_portrait: item.cover_portrait,
      backgroundImage: item.background_image || cover,
      chara_image: item.chara_image,
      synopsis,
      author,
      rating,
      totalChapters: latestChapterNum || 0,
      latest_chapter: latestChapterNum,
      releaseDate: item.release_year || '',
      release_year: item.release_year || '',
      country: item.country || '',
      status: (item.status || 'ongoing').toLowerCase(),
      format,
      type: Array.isArray(item.type) ? (item.type[0]?.name || '') : (item.type || ''),
      genreIds: genres.map(g => g.id!),
      genres,
      totalViews: views,
      bookmarkCount: bookmarks,
      badges: item.badges,
    },
    chapters,
    metadata: {
      views: {
        analytics: views,
        history: views,
        total: views,
      },
      bookmarkCount: bookmarks,
    },
  };
}

/**
 * Mengambil daftar komik featured / banner untuk carousel utama
 */
export async function getBanners(): Promise<Series[]> {
  try {
    const res = await fetchFromShinigami<any>('/slider');
    const items = Array.isArray(res?.data) ? res.data : [];
    if (items.length > 0) {
      return items.map(normalizeManga);
    }

    // Fallback ke recommended dari /home
    const homeRes = await fetchFromShinigami<any>('/home');
    const recs = homeRes?.data?.recommended || homeRes?.data?.popular || [];
    return recs.slice(0, 8).map(normalizeManga);
  } catch (error) {
    console.error('Error fetching banners from Shinigami:', error);
    return [];
  }
}

/**
 * Mengambil komik update terbaru
 */
export async function getLatestUpdates(page = 1, take = 18): Promise<SeriesListResponse> {
  try {
    // If page is 1, check /home or /latest
    const res = await fetchFromShinigami<any>(`/latest?page=${page}&page_size=${take}`);
    const items = Array.isArray(res?.data) ? res.data : [];
    const pagination = res?.pagination || {};

    return {
      status: 200,
      data: items.map(normalizeManga),
      meta: {
        total: pagination.total_record || items.length,
        page: pagination.current_page || page,
        lastPage: pagination.total_pages || Math.ceil((pagination.total_record || items.length) / take) || 1,
        pageSize: pagination.page_size || take,
      },
    };
  } catch (error) {
    console.error('Error fetching latest updates from Shinigami:', error);
    return { status: 500, data: [], meta: { total: 0, page, lastPage: 1 } };
  }
}

/**
 * Mengambil komik update terbaru dengan chapter terkini
 */
export async function getUpdatesWithChapters(page = 1, take = 30): Promise<SeriesListResponse> {
  return getLatestUpdates(page, take);
}

/**
 * Mengambil komik rilis baru / recommended
 */
export async function getNewSeries(take = 12): Promise<Series[]> {
  try {
    const res = await fetchFromShinigami<any>(`/recommended?page=1`);
    const items = Array.isArray(res?.data) ? res.data : [];
    return items.slice(0, take).map(normalizeManga);
  } catch (error) {
    console.error('Error fetching recommended from Shinigami:', error);
    return [];
  }
}

/**
 * Mengambil ranking komik terpopuler
 */
export async function getRankings(period: 'daily' | 'weekly' | 'monthly' = 'monthly', take = 20): Promise<Series[]> {
  try {
    const res = await fetchFromShinigami<any>(`/popular?page=1&page_size=${take}`);
    const items = Array.isArray(res?.data) ? res.data : [];
    return items.map(normalizeManga);
  } catch (error) {
    console.error('Error fetching rankings from Shinigami:', error);
    return [];
  }
}

/**
 * Mengambil komik terpopuler hari ini
 */
export async function getPopularToday(take = 12): Promise<Series[]> {
  return getRankings('daily', take);
}

/**
 * Mengambil daftar genre
 */
export async function getGenres(): Promise<Genre[]> {
  try {
    const res = await fetchFromShinigami<any>('/genres');
    const items = Array.isArray(res?.data) ? res.data : [];
    return items.map((g: any) => ({
      id: g.id || g.slug || g.name,
      name: g.name,
      slug: g.slug || g.name.toLowerCase(),
      data: { name: g.name },
    }));
  } catch (error) {
    console.error('Error fetching genres from Shinigami:', error);
    return [];
  }
}

/**
 * Mengambil daftar pengumuman
 */
export async function getAnnouncements(take = 3): Promise<any[]> {
  return [];
}

/**
 * Mengambil komik yang sudah tamat (completed)
 */
export async function getCompletedSeries(page = 1, take = 18): Promise<SeriesListResponse> {
  try {
    const res = await fetchFromShinigami<any>(`/list?format=&page=${page}`);
    const items = Array.isArray(res?.data) ? res.data : [];
    const pagination = res?.pagination || {};
    return {
      status: 200,
      data: items.map(normalizeManga),
      meta: {
        total: pagination.total_record || items.length,
        page: pagination.current_page || page,
        lastPage: pagination.total_pages || 1,
        pageSize: pagination.page_size || take,
      },
    };
  } catch (error) {
    console.error('Error fetching completed series from Shinigami:', error);
    return { status: 500, data: [], meta: { total: 0, page, lastPage: 1 } };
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
    const page = params.page || 1;
    const take = params.take || 20;

    // 1. If searching with keyword
    if (params.title && params.title.trim()) {
      const res = await fetchFromShinigami<any>(`/search/${encodeURIComponent(params.title.trim())}`);
      const items = Array.isArray(res?.data) ? res.data : [];
      const pagination = res?.pagination || {};

      return {
        status: 200,
        data: items.map(normalizeManga),
        meta: {
          total: pagination.total_record || items.length,
          page: pagination.current_page || 1,
          lastPage: pagination.total_pages || 1,
          pageSize: pagination.page_size || take,
        },
      };
    }

    // 2. If filtering by format
    if (params.format && params.format !== 'all') {
      const res = await fetchFromShinigami<any>(`/list?format=${encodeURIComponent(params.format)}&page=${page}`);
      const items = Array.isArray(res?.data) ? res.data : [];
      const pagination = res?.pagination || {};

      return {
        status: 200,
        data: items.map(normalizeManga),
        meta: {
          total: pagination.total_record || items.length,
          page: pagination.current_page || page,
          lastPage: pagination.total_pages || 1,
          pageSize: pagination.page_size || take,
        },
      };
    }

    // 3. Default to latest or popular
    const endpoint = params.sort === 'views' ? `/popular?page=${page}&page_size=${take}` : `/latest?page=${page}&page_size=${take}`;
    const res = await fetchFromShinigami<any>(endpoint);
    const items = Array.isArray(res?.data) ? res.data : [];
    const pagination = res?.pagination || {};

    return {
      status: 200,
      data: items.map(normalizeManga),
      meta: {
        total: pagination.total_record || items.length,
        page: pagination.current_page || page,
        lastPage: pagination.total_pages || 1,
        pageSize: pagination.page_size || take,
      },
    };
  } catch (error) {
    console.error('Error in getSeriesCatalog from Shinigami:', error);
    return { status: 500, data: [], meta: { total: 0, page: 1, lastPage: 1 } };
  }
}

/**
 * Mengambil detail komik beserta daftar chapternya
 */
export async function getSeriesDetailWithChapters(mangaIdOrSlug: string): Promise<{
  series: Series | null;
  chapters: Chapter[];
}> {
  try {
    let mangaId = mangaIdOrSlug;

    // If param is not UUID format, search by keyword first to resolve manga_id
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(mangaIdOrSlug)) {
      const searchRes = await fetchFromShinigami<any>(`/search/${encodeURIComponent(mangaIdOrSlug.replace(/-/g, ' '))}`);
      const results = Array.isArray(searchRes?.data) ? searchRes.data : [];
      if (results.length > 0 && results[0].manga_id) {
        mangaId = results[0].manga_id;
      }
    }

    // 1. Fetch series detail
    const detailRes = await fetchFromShinigami<any>(`/detail/${encodeURIComponent(mangaId)}`);
    const rawDetail = detailRes?.data;
    if (!rawDetail) {
      return { series: null, chapters: [] };
    }

    const series = normalizeManga(rawDetail);

    // 2. Fetch all chapters
    let chapters: Chapter[] = [];
    try {
      const chaptersRes = await fetchFromShinigami<any>(`/chapters/${encodeURIComponent(mangaId)}?page_size=500`);
      const rawChapters = Array.isArray(chaptersRes?.data) ? chaptersRes.data : [];

      chapters = rawChapters.map((ch: any) => ({
        id: ch.chapter_id || ch.chapter_number,
        chapter_id: ch.chapter_id,
        chapter_number: ch.chapter_number,
        chapterIndex: ch.chapter_number,
        title: ch.chapter_title ? `Chapter ${ch.chapter_number}: ${ch.chapter_title}` : `Chapter ${ch.chapter_number}`,
        thumbnail: ch.thumbnail || series.data.coverImage,
        views: ch.views || 0,
        release_date: ch.release_date,
        createdAt: ch.release_date,
        data: {
          index: ch.chapter_number,
          title: ch.chapter_title ? `Chapter ${ch.chapter_number}: ${ch.chapter_title}` : `Chapter ${ch.chapter_number}`,
          slug: String(ch.chapter_number),
          thumbnail: ch.thumbnail || series.data.coverImage,
          totalViews: ch.views || 0,
        },
      }));
    } catch (chErr) {
      console.error(`Error fetching chapters for ${mangaId}:`, chErr);
    }

    series.chapters = chapters;
    return { series, chapters };
  } catch (error) {
    console.error(`Error fetching series detail for ${mangaIdOrSlug}:`, error);
    return { series: null, chapters: [] };
  }
}

/**
 * Mengambil detail chapter tertentu beserta gambar komiknya
 */
export async function getChapterDetail(
  mangaIdOrSlug: string,
  chapterIndexOrId: string | number
): Promise<Chapter | null> {
  try {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let chapterId = String(chapterIndexOrId);

    // If chapterIndexOrId is a chapter number (e.g. "181"), we need chapter_id from chapters list
    if (!uuidRegex.test(chapterId)) {
      const { chapters } = await getSeriesDetailWithChapters(mangaIdOrSlug);
      const target = chapters.find(
        (c) => String(c.chapter_number) === String(chapterIndexOrId) || String(c.chapterIndex) === String(chapterIndexOrId)
      );
      if (target?.chapter_id) {
        chapterId = target.chapter_id;
      }
    }

    // Call /read/:chapter_id
    const readRes = await fetchFromShinigami<any>(`/read/${encodeURIComponent(chapterId)}`);
    const rawRead = readRes?.data;
    if (!rawRead) return null;

    const images: string[] = Array.isArray(rawRead.images) ? rawRead.images : [];
    const chNum = rawRead.chapter_number || chapterIndexOrId;

    return {
      id: rawRead.chapter_id || chapterId,
      chapter_id: rawRead.chapter_id || chapterId,
      chapter_number: chNum,
      chapterIndex: chNum,
      manga_id: rawRead.manga_id,
      title: rawRead.chapter_title ? `Chapter ${chNum}: ${rawRead.chapter_title}` : `Chapter ${chNum}`,
      thumbnail: rawRead.thumbnail,
      views: rawRead.views || 0,
      release_date: rawRead.release_date,
      images,
      prev_chapter: rawRead.prev_chapter,
      next_chapter: rawRead.next_chapter,
      data: {
        index: chNum,
        title: rawRead.chapter_title ? `Chapter ${chNum}: ${rawRead.chapter_title}` : `Chapter ${chNum}`,
        thumbnail: rawRead.thumbnail,
        images,
      },
    };
  } catch (error) {
    console.error(`Error fetching chapter detail for ${mangaIdOrSlug} ch ${chapterIndexOrId}:`, error);
    return null;
  }
}
