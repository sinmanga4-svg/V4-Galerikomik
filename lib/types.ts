export interface Genre {
  id?: number | string;
  name: string;
  slug?: string;
  createdAt?: string;
  updatedAt?: string;
  data?: {
    name: string;
    description?: string;
  };
}

export interface Chapter {
  id?: number | string;
  chapter_id?: string;
  chapter_number?: number | string;
  chapterIndex?: number | string;
  manga_id?: string;
  title?: string | null;
  chapter_title?: string | null;
  thumbnail?: string | null;
  views?: number | string | {
    analytics?: string | number;
    history?: string | number;
    total?: string | number;
  };
  release_date?: string;
  createdAt?: string;
  updatedAt?: string;
  seriesId?: number | string;
  isDraft?: boolean;
  data?: {
    index?: number | string;
    title?: string | null;
    slug?: string | null;
    thumbnail?: string | null;
    totalViews?: string | number;
    images?: string[];
  };
  images?: string[];
  dataImages?: Record<string, string>;
  prev_chapter?: {
    chapter_id?: string;
    chapter_number?: number | string;
  } | null;
  next_chapter?: {
    chapter_id?: string;
    chapter_number?: number | string;
  } | null;
  isRead?: boolean;
}

export interface SeriesData {
  title: string;
  nativeTitle?: string;
  slug: string;
  manga_id?: string;
  coverImage: string;
  cover_portrait?: string | null;
  backgroundImage?: string;
  chara_image?: string;
  synopsis?: string;
  isHot?: boolean;
  isNew?: boolean;
  author?: string;
  rating?: number | string;
  totalChapters?: string | number;
  latest_chapter?: number | string;
  releaseDate?: string;
  release_year?: string;
  country?: string;
  status?: 'ongoing' | 'completed' | string;
  format?: 'manga' | 'manhwa' | 'manhua' | string;
  type?: string;
  genreIds?: (number | string)[];
  genres?: Genre[];
  totalViews?: string | number;
  bookmarkCount?: string | number;
  isBanner?: boolean;
  bannerIndex?: number;
  badges?: Array<{ name: string; color: string }>;
}

export interface Series {
  id: number | string;
  manga_id?: string;
  createdAt?: string;
  updatedAt?: string;
  isDraft?: boolean;
  data: SeriesData;
  chapters?: Chapter[];
  metadata?: {
    views?: {
      analytics?: number;
      history?: number;
      total?: string | number;
    };
    bookmarkCount?: number;
    ranking?: number;
  };
}

export interface PaginationMeta {
  total: number;
  page: number;
  lastPage: number;
  pageSize?: number;
}

export interface SeriesListResponse {
  status: number | string;
  message?: string;
  data: Series[];
  meta: PaginationMeta;
}

export interface BookmarkItem {
  id: number | string;
  slug: string;
  title: string;
  coverImage: string;
  format?: string;
  rating?: number | string;
  savedAt: number;
}

export interface HistoryItem {
  id: number | string;
  slug: string;
  seriesSlug?: string;
  title: string;
  coverImage: string;
  chapterIndex: string | number;
  chapterTitle?: string;
  readAt: number;
}
