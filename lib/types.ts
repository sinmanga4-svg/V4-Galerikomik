export interface Genre {
  id: number;
  createdAt: string;
  updatedAt: string;
  data: {
    name: string;
    description?: string;
  };
}

export interface Chapter {
  id: number;
  createdAt: string;
  updatedAt: string;
  seriesId?: number;
  chapterIndex?: number | string;
  isDraft: boolean;
  data?: {
    index?: number | string;
    title?: string | null;
    slug?: string | null;
    thumbnail?: string | null;
    totalViews?: string | number;
    images?: string[];
  };
  views?: {
    analytics?: string | number;
    history?: string | number;
    total?: string | number;
  };
  dataImages?: Record<string, string>;
  isRead?: boolean;
}

export interface SeriesData {
  title: string;
  nativeTitle?: string;
  slug: string;
  coverImage: string;
  backgroundImage?: string;
  synopsis?: string;
  isHot?: boolean;
  isNew?: boolean;
  author?: string;
  rating?: number;
  totalChapters?: string | number;
  releaseDate?: string;
  status?: 'ongoing' | 'completed' | string;
  format?: 'manga' | 'manhwa' | 'manhua' | string;
  type?: string;
  genreIds?: number[];
  genres?: Genre[];
  totalViews?: string | number;
  bookmarkCount?: string | number;
  isBanner?: boolean;
  bannerIndex?: number;
}

export interface Series {
  id: number;
  createdAt: string;
  updatedAt: string;
  isDraft: boolean;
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
}

export interface SeriesListResponse {
  status: number;
  message?: string;
  data: Series[];
  meta: PaginationMeta;
}

export interface BookmarkItem {
  id: number;
  slug: string;
  title: string;
  coverImage: string;
  format?: string;
  rating?: number;
  savedAt: number;
}

export interface HistoryItem {
  seriesId: number | string;
  seriesSlug: string;
  title: string;
  coverImage: string;
  chapterId?: number | string;
  chapterIndex: number | string;
  readAt: number;
}
