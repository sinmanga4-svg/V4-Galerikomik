'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileDown } from 'lucide-react';
import { Series, Chapter } from '@/lib/types';
import { downloadChapterAsPDF, DownloadProgress } from '@/lib/pdfDownloader';
import PdfDownloadModal from './PdfDownloadModal';

interface SeriesDetailScreenProps {
  series: Series;
  chapters: Chapter[];
  slug: string;
}

// Helper to format numbers (1.2K, 3.5M, etc.)
function formatNumber(num: number | string | undefined | null): string {
  if (num === undefined || num === null) return '0';
  const n = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(n) || n === 0) return '0';
  if (n >= 1_000_000) {
    return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (n >= 1_000) {
    return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return n.toLocaleString('id-ID');
}

// Helper to format date
function formatDate(dateStr?: string): string {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const now = new Date();
    const diffHours = (now.getTime() - d.getTime()) / (1000 * 60 * 60);

    if (diffHours < 24 && diffHours >= 0) {
      if (diffHours < 1) return 'Baru saja';
      return `${Math.floor(diffHours)} jam lalu`;
    }
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function SeriesDetailScreen({ series, chapters, slug }: SeriesDetailScreenProps) {
  const router = useRouter();
  const data = series.data || {};

  const seriesAny = series as any;
  const dataAny = (series.data || {}) as any;

  const title = data.title || 'Untitled';
  const coverImage = data.coverImage || '/logo/Logo Drak VT 1.png';
  const bgImage = data.backgroundImage || coverImage;
  const rawRating = data.rating ? parseFloat(String(data.rating)) : 8.5;
  const rating = !isNaN(rawRating) ? rawRating.toFixed(1) : '8.5';

  // Calculate views & bookmarks
  const totalViews = useMemo(() => {
    let sum = 0;
    if (chapters && chapters.length > 0) {
      for (const ch of chapters) {
        const chAny = ch as any;
        const v = parseFloat(String(typeof ch.views === 'object' ? ch.views?.total : (ch.views || ch.data?.totalViews || chAny.totalViews || '0')));
        if (!isNaN(v)) sum += v;
      }
    }
    if (sum === 0) {
      const v = parseFloat(String(seriesAny.dataMetadata?.totalViews || dataAny.totalViews || data.totalViews || '0'));
      if (!isNaN(v)) sum = v;
    }
    return sum;
  }, [chapters, dataAny.totalViews, data.totalViews, seriesAny.dataMetadata]);

  const totalBookmarks = dataAny.totalBookmarks ? parseInt(String(dataAny.totalBookmarks), 10) : (seriesAny.bookmarkCount || 0);
  const author = data.author || '-';
  const format = (data.format || 'manhwa').toLowerCase();
  const status = (data.status || 'ongoing').toLowerCase();
  const genres = (data.genres || [])
    .map((g: any) => g.data?.name || g.name || '')
    .filter(Boolean);

  const synopsis = data.synopsis?.trim() || '';
  const nativeTitle = data.nativeTitle?.trim() || dataAny.alternativeTitles?.trim() || '';
  const rank = dataAny.rank || seriesAny.ranking || undefined;

  // Local states
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showMobileModal, setShowMobileModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewestFirst, setIsNewestFirst] = useState(true);
  const [readChapters, setReadChapters] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Check bookmark & read history
  useEffect(() => {
    try {
      // Local Bookmarks
      const bmarksStr = localStorage.getItem('galeri_bookmarks');
      if (bmarksStr) {
        const bmarks = JSON.parse(bmarksStr);
        if (Array.isArray(bmarks) && bmarks.some((b: any) => b.slug === slug || b.id === series.id)) {
          setIsBookmarked(true);
        }
      }

      // Read history
      const histStr = localStorage.getItem('galeri_history');
      if (histStr) {
        const hist = JSON.parse(histStr);
        if (Array.isArray(hist)) {
          const reads = hist
            .filter((h: any) => h.seriesSlug === slug)
            .map((h: any) => String(h.chapterIndex));
          setReadChapters(reads);
        }
      }
    } catch (e) {
      console.error(e);
    }

    // Cloud D1 Bookmark Sync
    fetch('/api/user/bookmarks')
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && Array.isArray(data.bookmarks)) {
          const isCloudBookmarked = data.bookmarks.some((b: any) => b.series_slug === slug);
          if (isCloudBookmarked) {
            setIsBookmarked(true);
          }
        }
      })
      .catch(() => {});
  }, [slug, series.id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Toggle bookmark with Cloudflare D1 Database Sync
  const toggleBookmark = async () => {
    try {
      const bmarksStr = localStorage.getItem('galeri_bookmarks');
      let bmarks: any[] = bmarksStr ? JSON.parse(bmarksStr) : [];
      if (!Array.isArray(bmarks)) bmarks = [];

      const exists = bmarks.some((b) => b.slug === slug || b.id === series.id);
      const nextIsBookmarked = !exists;

      if (exists) {
        bmarks = bmarks.filter((b) => b.slug !== slug && b.id !== series.id);
        setIsBookmarked(false);
        showToast('Dihapus dari Bookmark');
      } else {
        bmarks.unshift({
          id: series.id,
          slug,
          title,
          coverImage,
          format,
          status,
          rating,
          addedAt: new Date().toISOString(),
        });
        setIsBookmarked(true);
        showToast('Berhasil ditambahkan ke Bookmark!');
      }
      localStorage.setItem('galeri_bookmarks', JSON.stringify(bmarks));

      // Sync to Cloudflare D1
      await fetch('/api/user/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seriesSlug: slug,
          seriesTitle: title,
          seriesCover: coverImage,
          format,
          rating,
          action: nextIsBookmarked ? 'add' : 'remove',
        }),
      });
    } catch (e) {
      console.error('Error toggling bookmark:', e);
    }
  };

  // Process chapters
  const chapterList = useMemo(() => {
    return chapters.map((ch) => {
      const chAny = ch as any;
      const chIdx = String(ch.chapterIndex ?? ch.data?.index ?? ch.data?.slug ?? '1');
      const chViews = typeof ch.views === 'object' ? (ch.views?.total ?? '0') : (ch.views ?? ch.data?.totalViews ?? chAny.totalViews ?? '0');
      const chDate = ch.release_date || ch.createdAt || ch.updatedAt || '';
      const isRead = readChapters.includes(chIdx);
      const chThumbnail = ch.thumbnail || ch.data?.thumbnail || coverImage || '';

      return {
        id: ch.id,
        chapter: chIdx,
        title: ch.data?.title || ch.title || '',
        thumbnail: chThumbnail,
        views: formatNumber(chViews),
        date: formatDate(chDate),
        isRead,
        href: `/series/${encodeURIComponent(slug)}/chapter/${encodeURIComponent(chIdx)}`,
      };
    });
  }, [chapters, readChapters, slug, coverImage]);

  // Filter & sort chapters
  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = chapterList.filter(
      (c) =>
        `chapter ${c.chapter}`.toLowerCase().includes(q) ||
        c.chapter.toLowerCase().includes(q) ||
        (c.title && c.title.toLowerCase().includes(q))
    );

    return list.sort((a, b) => {
      const numA = parseFloat(a.chapter) || 0;
      const numB = parseFloat(b.chapter) || 0;
      return isNewestFirst ? numB - numA : numA - numB;
    });
  }, [chapterList, searchQuery, isNewestFirst]);

  // First & Latest Chapter
  const firstChapter = useMemo(() => {
    if (chapterList.length === 0) return null;
    return [...chapterList].sort((a, b) => (parseFloat(a.chapter) || 0) - (parseFloat(b.chapter) || 0))[0];
  }, [chapterList]);

  // Flag image based on format
  const flagSrc =
    format === 'manhwa'
      ? '/flag/south-korea.png'
      : format === 'manhua'
      ? '/flag/china.png'
      : '/flag/japan.png';

  const formatName =
    format === 'manhwa' ? 'MANHWA' : format === 'manhua' ? 'MANHUA' : 'MANGA';

  // Synopsis truncation for desktop & mobile
  const desktopSynopsis =
    !isExpanded && synopsis.length > 420
      ? `${synopsis.slice(0, 420).trimEnd()}…`
      : synopsis;

  const mobileSynopsisWords = synopsis.trim().split(/\s+/);
  const mobileShortSynopsis =
    mobileSynopsisWords.length <= 12
      ? synopsis.trim()
      : `${mobileSynopsisWords.slice(0, 12).join(' ')}…`;

  // PDF Download States
  const [downloadingChapter, setDownloadingChapter] = useState<string | number>('1');
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<DownloadProgress | null>(null);
  const pdfAbortControllerRef = useRef<AbortController | null>(null);

  const extractImagesFromChapter = (ch: any): string[] => {
    if (!ch) return [];
    if (Array.isArray(ch.data?.images) && ch.data.images.length > 0) {
      return ch.data.images.filter((img: any) => typeof img === 'string' && img.trim().length > 0);
    }
    if (Array.isArray(ch.images) && ch.images.length > 0) {
      return ch.images.filter((img: any) => typeof img === 'string' && img.trim().length > 0);
    }
    const imagesObj = ch.dataImages || {};
    const keys = Object.keys(imagesObj);
    if (keys.length > 0) {
      return keys
        .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
        .map((k) => imagesObj[k])
        .filter((img) => typeof img === 'string' && img.trim().length > 0);
    }
    return [];
  };

  const handleDownloadChapter = async (chIdx: string | number) => {
    const chStr = String(chIdx);
    setDownloadingChapter(chStr);
    setIsPdfModalOpen(true);
    setPdfProgress({
      current: 0,
      total: 1,
      percent: 0,
      phase: 'preparing',
    });

    const abortController = new AbortController();
    pdfAbortControllerRef.current = abortController;

    try {
      // Check if chapter in props already has images or fetch from API
      const existingCh = chapters.find(
        (c) => String(c.chapterIndex ?? c.data?.index ?? c.data?.slug ?? '') === chStr
      );
      let imgList = extractImagesFromChapter(existingCh);

      if (imgList.length === 0) {
        setPdfProgress({
          current: 0,
          total: 1,
          percent: 5,
          phase: 'preparing',
        });
        const res = await fetch(
          `/api/voratoon/series/${encodeURIComponent(slug)}/chapters/${encodeURIComponent(chStr)}`,
          { signal: abortController.signal }
        );
        if (!res.ok) throw new Error('Gagal mengambil data chapter dari server.');
        const json = await res.json();
        const fetchedCh = json?.data || json;
        imgList = extractImagesFromChapter(fetchedCh);
      }

      if (imgList.length === 0) {
        throw new Error('Gambar tidak ditemukan untuk chapter ini.');
      }

      await downloadChapterAsPDF({
        seriesTitle: title || 'Comic',
        chapterIndex: chStr,
        imageUrls: imgList,
        signal: abortController.signal,
        onProgress: (progress) => {
          setPdfProgress(progress);
        },
      });
    } catch (err: any) {
      if (abortController.signal.aborted) {
        setIsPdfModalOpen(false);
        return;
      }
      setPdfProgress({
        current: 0,
        total: 1,
        percent: 0,
        phase: 'error',
        errorMsg: err?.message || 'Gagal mengunduh chapter sebagai PDF.',
      });
    }
  };

  const handleCancelPdfDownload = () => {
    if (pdfAbortControllerRef.current) {
      pdfAbortControllerRef.current.abort();
      pdfAbortControllerRef.current = null;
    }
    setIsPdfModalOpen(false);
    setPdfProgress(null);
  };

  return (
    <main className="series-detail-screen">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '80px',
            right: '24px',
            zIndex: 9999,
            background: 'rgba(22, 27, 34, 0.95)',
            color: '#fff',
            border: '1px solid #ff7f00',
            borderRadius: '10px',
            padding: '12px 20px',
            fontSize: '14px',
            fontWeight: 600,
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>✓ {toastMessage}</span>
        </div>
      )}

      {/* Mobile Backdrop Blur */}
      <div aria-hidden="true" className="mobile-bg-blur">
        <img src={bgImage} alt="" referrerPolicy="no-referrer" />
      </div>

      <div className="container">
        <div className="detail-main">
          {/* ================= LEFT COLUMN (Desktop) ================= */}
          <aside className="left-col">
            {/* Cover Image */}
            <div className="cover-wrapper">
              <img src={coverImage} alt={`Cover ${title}`} referrerPolicy="no-referrer" />
            </div>

            {/* Stats Grid */}
            <div className="panel-box">
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-val yellow">
                    <img
                      src="/icons/series-detail/rating.png"
                      alt=""
                      className="detail-icon icon-rating"
                    />
                    {rating}
                  </span>
                  <span className="stat-label">Rating</span>
                </div>

                <div className="stat-item">
                  <span className="stat-val green">
                    <img
                      src="/icons/series-detail/views.png"
                      alt=""
                      className="detail-icon icon-views"
                    />
                    {formatNumber(totalViews)}
                  </span>
                  <span className="stat-label">Total Views</span>
                </div>

                <div className="stat-item">
                  <span className="stat-val blue">
                    <img
                      src="/icons/series-detail/bookmark-inactive.png"
                      alt=""
                      className="detail-icon icon-bookmark"
                    />
                    {formatNumber(totalBookmarks)}
                  </span>
                  <span className="stat-label">Bookmarks</span>
                </div>
              </div>
            </div>

            {/* Info Grid (Status & Format) */}
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Status</span>
                <strong className="info-val">
                  <span
                    className={`dot ${
                      status === 'completed' ? 'blue' : 'green'
                    }`}
                    style={{
                      backgroundColor:
                        status === 'completed' ? '#3b82f6' : '#22c55e',
                    }}
                  />
                  {status.toUpperCase()}
                </strong>
              </div>

              <div className="info-item">
                <span className="info-label">Format</span>
                <strong className="info-val">
                  <span className="dot purple" />
                  {formatName}
                </strong>
              </div>
            </div>

            {/* Info List (Author) */}
            <div className="info-list">
              <div className="info-list-item">
                <span>✎ Author</span>
                <strong>{author}</strong>
              </div>
            </div>

            {/* Tags / Genres Container */}
            {genres.length > 0 && (
              <div className="tags-container">
                {genres.map((genre) => (
                  <Link
                    key={genre}
                    href={`/browse?genre=${encodeURIComponent(genre)}`}
                    className="tag"
                  >
                    {genre}
                  </Link>
                ))}
              </div>
            )}
          </aside>

          {/* ================= RIGHT COLUMN ================= */}
          <div className="right-col">
            {/* Mobile Top Cover */}
            <div className="mobile-top-cover">
              <img src={coverImage} alt={`Cover ${title}`} />
            </div>

            {/* Top Header Card */}
            <section className="top-header">
              <h1 className="series-title">{title}</h1>

              {nativeTitle && (
                <p className="alternative-title">{nativeTitle}</p>
              )}

              <div className="sub-header">
                {rank && (
                  <span className="rank-badge">
                    <img
                      src="/icons/series-detail/rank.png"
                      alt=""
                      className="detail-icon icon-rank"
                    />
                    #{rank} Rank
                  </span>
                )}

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(255, 127, 0, 0.15)',
                    border: '1px solid rgba(255, 127, 0, 0.3)',
                    color: 'var(--primary-purple)',
                    padding: '3px 9px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  <img
                    src={flagSrc}
                    alt={formatName}
                    style={{
                      width: '15px',
                      height: '10px',
                      objectFit: 'cover',
                      borderRadius: '2px',
                    }}
                  />
                  {formatName}
                </span>
              </div>

              {/* Desktop Synopsis */}
              {synopsis && (
                <p className="synopsis synopsis-desktop">{desktopSynopsis}</p>
              )}

              {/* Mobile Synopsis */}
              {synopsis && (
                <p className="synopsis synopsis-mobile">{mobileShortSynopsis}</p>
              )}

              {synopsis && (
                <button
                  type="button"
                  className="show-more"
                  onClick={() => {
                    if (window.matchMedia('(max-width: 992px)').matches) {
                      setShowMobileModal(true);
                      document.body.style.overflow = 'hidden';
                    } else {
                      setIsExpanded(!isExpanded);
                    }
                  }}
                >
                  {isExpanded ? 'Show less ∧' : 'Show more ∨'}
                </button>
              )}
            </section>

            {/* Mobile Stats Panel */}
            <div className="mobile-stats">
              <div className="panel-box">
                <div className="stats-grid">
                  <div className="stat-item">
                    <span className="stat-val yellow">
                      <img
                        src="/icons/series-detail/rating.png"
                        alt=""
                        className="detail-icon icon-rating"
                      />
                      {rating}
                    </span>
                    <span className="stat-label">Rating</span>
                  </div>

                  <div className="stat-item">
                    <span className="stat-val green">
                      <img
                        src="/icons/series-detail/views.png"
                        alt=""
                        className="detail-icon icon-views"
                      />
                      {formatNumber(totalViews)}
                    </span>
                    <span className="stat-label">Total Views</span>
                  </div>

                  <div className="stat-item">
                    <span className="stat-val blue">
                      <img
                        src="/icons/series-detail/bookmark-inactive.png"
                        alt=""
                        className="detail-icon icon-bookmark"
                      />
                      {formatNumber(totalBookmarks)}
                    </span>
                    <span className="stat-label">Bookmarks</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="action-buttons">
              <button
                type="button"
                className={`btn btn-bookmark${isBookmarked ? ' active' : ''}`}
                onClick={toggleBookmark}
              >
                <img
                  src={
                    isBookmarked
                      ? '/icons/series-detail/bookmark-active.png'
                      : '/icons/series-detail/bookmark-inactive.png'
                  }
                  alt=""
                  className="detail-icon icon-bookmark"
                />
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>

              {firstChapter ? (
                <Link href={firstChapter.href} className="btn btn-first">
                  <img
                    src="/icons/series-detail/views.png"
                    alt=""
                    className="detail-icon icon-views"
                  />
                  First Chapter
                </Link>
              ) : (
                <button type="button" className="btn btn-first" disabled>
                  <img
                    src="/icons/series-detail/views.png"
                    alt=""
                    className="detail-icon icon-views"
                  />
                  First Chapter
                </button>
              )}

              <button
                type="button"
                className="btn btn-first"
                onClick={() => {
                  showToast('Fitur Readlist telah disimpan!');
                }}
              >
                <img
                  src="/icons/series-detail/readlist.png"
                  alt=""
                  className="detail-icon icon-readlist"
                />
                Readlist
              </button>
            </div>

            {/* Chapters Section */}
            <section className="chapters-section">
              <header className="chapters-header">
                <h2>{chapters.length} Chapters</h2>
                <button
                  type="button"
                  className="btn-sort"
                  onClick={() => setIsNewestFirst(!isNewestFirst)}
                >
                  ≡ {isNewestFirst ? '↑ Newest' : '↓ Oldest'}
                </button>
              </header>

              <label className="search-container">
                <span className="sr-only">Search chapters</span>
                <input
                  type="search"
                  className="search-input"
                  placeholder="Search chapters..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </label>

              {filteredChapters.length > 0 ? (
                <ul className="chapter-list">
                  {filteredChapters.map((ch) => (
                    <li key={`${ch.id}-${ch.chapter}`}>
                      <Link
                        href={ch.href}
                        className={`chapter-item${ch.isRead ? ' is-read' : ''}`}
                      >
                        <div className="chapter-left">
                          {ch.thumbnail && (
                            <div className="chapter-thumb-wrapper">
                              <img
                                src={ch.thumbnail}
                                alt={`Thumb Chapter ${ch.chapter}`}
                                className="chapter-thumb-img"
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = coverImage || '/og-thumb.jpg';
                                }}
                              />
                            </div>
                          )}
                          <div className="chapter-main-info">
                            <span className="chapter-title">
                              Chapter {ch.chapter}
                            </span>
                            {ch.title && ch.title !== `Chapter ${ch.chapter}` && (
                              <span className="chapter-subtitle">
                                {ch.title.replace(`Chapter ${ch.chapter}`, '').replace(/^[:\s-]+/, '')}
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="chapter-meta">
                          <span className="chapter-views">
                            <img
                              src="/icons/series-detail/views.png"
                              alt=""
                              className="detail-icon icon-views"
                            />
                            {ch.views}
                          </span>
                          <span className="chapter-date" suppressHydrationWarning>
                            {ch.date}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Tidak ada chapter yang sesuai pencarian.
                </div>
              )}
            </section>
          </div>
        </div>

      </div>

      {/* ================= MOBILE MODAL OVERLAY ================= */}
      {showMobileModal && (
        <div
          className="modal-overlay"
          onMouseDown={() => {
            setShowMobileModal(false);
            document.body.style.overflow = '';
          }}
        >
          <div
            className="modal-content"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <h2>Series Info</h2>
              <button
                type="button"
                className="close-btn"
                onClick={() => {
                  setShowMobileModal(false);
                  document.body.style.overflow = '';
                }}
              >
                ×
              </button>
            </header>

            <div className="modal-body">
              <div className="modal-hero">
                <img src={coverImage} alt="" className="modal-cover" />
                <div className="modal-hero-info">
                  <h2>{title}</h2>
                  <div className="modal-badges">
                    {rank && (
                      <span className="rank-badge">
                        <img
                          src="/icons/series-detail/rank.png"
                          alt=""
                          className="detail-icon icon-rank"
                        />
                        #{rank} Rank
                      </span>
                    )}
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'rgba(255, 127, 0, 0.15)',
                        border: '1px solid rgba(255, 127, 0, 0.3)',
                        color: 'var(--primary-purple)',
                        padding: '3px 9px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      <img
                        src={flagSrc}
                        alt={formatName}
                        style={{
                          width: '15px',
                          height: '10px',
                          objectFit: 'cover',
                          borderRadius: '2px',
                        }}
                      />
                      {formatName}
                    </span>
                  </div>
                </div>
              </div>

              {nativeTitle && (
                <section className="modal-section">
                  <h3>Alternative Titles</h3>
                  <p>{nativeTitle}</p>
                </section>
              )}

              {synopsis && (
                <section className="modal-section">
                  <h3>Description</h3>
                  <p>{synopsis}</p>
                </section>
              )}

              {genres.length > 0 && (
                <div className="tags-container">
                  {genres.map((genre) => (
                    <span key={genre} className="tag">
                      {genre}
                    </span>
                  ))}
                </div>
              )}

              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Status</span>
                  <strong className="info-val">
                    <span
                      className={`dot ${
                        status === 'completed' ? 'blue' : 'green'
                      }`}
                      style={{
                        backgroundColor:
                          status === 'completed' ? '#3b82f6' : '#22c55e',
                      }}
                    />
                    {status.toUpperCase()}
                  </strong>
                </div>

                <div className="info-item">
                  <span className="info-label">Format</span>
                  <strong className="info-val">
                    <span className="dot purple" />
                    {formatName}
                  </strong>
                </div>
              </div>

              <div className="info-list">
                <div className="info-list-item">
                  <span>✎ Author</span>
                  <strong>{author}</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn-report"
                onClick={() => {
                  const reason = window.prompt('Jelaskan kesalahan yang ditemukan:');
                  if (reason) {
                    showToast('Laporan berhasil dikirim.');
                  }
                }}
              >
                ⚑ Found a mistake?
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Download Progress Modal */}
      <PdfDownloadModal
        isOpen={isPdfModalOpen}
        seriesTitle={title || 'Comic'}
        chapterIndex={downloadingChapter}
        progress={pdfProgress}
        onCancel={handleCancelPdfDownload}
      />

      {/* Embedded Pixel-Perfect Series Detail CSS Matching Voratoon V1 */}
      <style jsx global>{`
        .series-detail-screen {
          --bg-body: #101014;
          --bg-panel: #161b22;
          --bg-panel-light: #1f2937;
          --border-color: #2b3242;
          --text-main: #f1f1f1;
          --text-muted: #94949e;
          --primary-purple: #ff7f00;
          --primary-yellow: #facc15;
          align-items: flex-start;
          background-color: var(--bg-body);
          color: var(--text-main);
          display: flex;
          font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
          justify-content: center;
          min-height: 100vh;
          padding: 40px 20px;
          box-sizing: border-box;
          width: 100%;
        }

        html[data-theme='light'] .series-detail-screen,
        [data-theme='light'] .series-detail-screen {
          --bg-body: #f8fafc;
          --bg-panel: #ffffff;
          --bg-panel-light: #f1f5f9;
          --border-color: #dbe3ee;
          --text-main: #0f172a;
          --text-muted: #64748b;
          --primary-purple: #ff7f00;
          background-color: #f8fafc !important;
          color: #0f172a !important;
        }

        html[data-theme='light'] .series-detail-screen .panel-box,
        [data-theme='light'] .series-detail-screen .panel-box {
          background-color: #ffffff !important;
          border-color: #dbe3ee !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
        }

        html[data-theme='light'] .series-detail-screen .cover-wrapper,
        [data-theme='light'] .series-detail-screen .cover-wrapper {
          box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12);
          border: 1px solid #dbe3ee;
          background: #ffffff;
        }

        html[data-theme='light'] .series-detail-screen .top-header,
        [data-theme='light'] .series-detail-screen .top-header {
          background-color: #ffffff !important;
          border-color: #dbe3ee !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
        }

        html[data-theme='light'] .series-detail-screen .series-title,
        [data-theme='light'] .series-detail-screen .series-title {
          color: #0f172a !important;
        }

        html[data-theme='light'] .series-detail-screen .alternative-title,
        [data-theme='light'] .series-detail-screen .alternative-title {
          color: #64748b !important;
        }

        html[data-theme='light'] .series-detail-screen .btn-sort,
        html[data-theme='light'] .series-detail-screen .chapter-title,
        html[data-theme='light'] .series-detail-screen .close-btn,
        html[data-theme='light'] .series-detail-screen .modal-section p,
        html[data-theme='light'] .series-detail-screen .search-input,
        html[data-theme='light'] .series-detail-screen .stat-val,
        html[data-theme='light'] .series-detail-screen .info-val,
        html[data-theme='light'] .series-detail-screen .info-list-item strong,
        html[data-theme='light'] .series-detail-screen .chapters-header h2,
        html[data-theme='light'] .series-detail-screen .modal-hero h2,
        html[data-theme='light'] .series-detail-screen .modal-header h2 {
          color: #0f172a !important;
        }

        html[data-theme='light'] .series-detail-screen .synopsis,
        [data-theme='light'] .series-detail-screen .synopsis {
          color: #334155 !important;
        }

        html[data-theme='light'] .series-detail-screen .chapters-section,
        [data-theme='light'] .series-detail-screen .chapters-section {
          background-color: #ffffff !important;
          border-color: #dbe3ee !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
        }

        html[data-theme='light'] .series-detail-screen .btn-sort,
        [data-theme='light'] .series-detail-screen .btn-sort {
          background-color: #f1f5f9 !important;
          border-color: #dbe3ee !important;
          color: #0f172a !important;
        }

        html[data-theme='light'] .series-detail-screen .search-input,
        [data-theme='light'] .series-detail-screen .search-input {
          background-color: #f8fafc !important;
          border-color: #cbd5e1 !important;
          color: #0f172a !important;
        }

        html[data-theme='light'] .series-detail-screen .chapter-item,
        [data-theme='light'] .series-detail-screen .chapter-item {
          border-bottom-color: #f1f5f9 !important;
        }

        html[data-theme='light'] .series-detail-screen .chapter-title,
        [data-theme='light'] .series-detail-screen .chapter-title {
          color: #0f172a !important;
        }

        html[data-theme='light'] .series-detail-screen .chapter-item.is-read .chapter-title,
        [data-theme='light'] .series-detail-screen .chapter-item.is-read .chapter-title {
          color: #ff7f00 !important;
        }

        html[data-theme='light'] .series-detail-screen .chapter-views,
        html[data-theme='light'] .series-detail-screen .chapter-date,
        [data-theme='light'] .series-detail-screen .chapter-views,
        [data-theme='light'] .series-detail-screen .chapter-date {
          color: #64748b !important;
        }

        html[data-theme='light'] .series-detail-screen .info-item,
        [data-theme='light'] .series-detail-screen .info-item {
          background-color: #f8fafc !important;
          border-color: #dbe3ee !important;
        }

        html[data-theme='light'] .series-detail-screen .info-label,
        [data-theme='light'] .series-detail-screen .info-label {
          color: #64748b !important;
        }

        html[data-theme='light'] .series-detail-screen .info-list-item,
        [data-theme='light'] .series-detail-screen .info-list-item {
          background-color: #f8fafc !important;
          border-color: #dbe3ee !important;
        }

        html[data-theme='light'] .series-detail-screen .info-list-item span,
        [data-theme='light'] .series-detail-screen .info-list-item span {
          color: #64748b !important;
        }

        html[data-theme='light'] .series-detail-screen .tag,
        [data-theme='light'] .series-detail-screen .tag {
          background-color: #f1f5f9 !important;
          border-color: #cbd5e1 !important;
          color: #334155 !important;
        }

        html[data-theme='light'] .series-detail-screen .tag:hover,
        [data-theme='light'] .series-detail-screen .tag:hover {
          border-color: #ff7f00 !important;
          color: #ff7f00 !important;
        }

        html[data-theme='light'] .series-detail-screen .stat-val.yellow,
        [data-theme='light'] .series-detail-screen .stat-val.yellow {
          color: #d97706 !important;
        }

        html[data-theme='light'] .series-detail-screen .stat-val.green,
        [data-theme='light'] .series-detail-screen .stat-val.green {
          color: #16a34a !important;
        }

        html[data-theme='light'] .series-detail-screen .stat-val.blue,
        [data-theme='light'] .series-detail-screen .stat-val.blue {
          color: #2563eb !important;
        }

        html[data-theme='light'] .series-detail-screen .stat-label,
        [data-theme='light'] .series-detail-screen .stat-label {
          color: #64748b !important;
        }

        html[data-theme='light'] .series-detail-screen .btn-first,
        [data-theme='light'] .series-detail-screen .btn-first {
          background-color: #f1f5f9 !important;
          border: 1px solid #dbe3ee !important;
          color: #0f172a !important;
        }

        html[data-theme='light'] .series-detail-screen .btn-first:hover,
        [data-theme='light'] .series-detail-screen .btn-first:hover {
          background-color: #e2e8f0 !important;
        }

        html[data-theme='light'] .series-detail-screen .btn-bookmark,
        [data-theme='light'] .series-detail-screen .btn-bookmark {
          background-color: #f1f5f9 !important;
          border: 1px solid #dbe3ee !important;
          color: #0f172a !important;
        }

        html[data-theme='light'] .series-detail-screen .btn-bookmark.active,
        [data-theme='light'] .series-detail-screen .btn-bookmark.active {
          background-color: #ff7f00 !important;
          border-color: #ff7f00 !important;
          color: #ffffff !important;
        }

        html[data-theme='light'] .series-detail-screen .detail-comments,
        [data-theme='light'] .series-detail-screen .detail-comments {
          background-color: #ffffff !important;
          border-color: #dbe3ee !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
        }

        html[data-theme='light'] .series-detail-screen .modal-overlay,
        [data-theme='light'] .series-detail-screen .modal-overlay {
          background: rgba(15, 23, 42, 0.6) !important;
        }

        html[data-theme='light'] .series-detail-screen .modal-content,
        [data-theme='light'] .series-detail-screen .modal-content {
          background-color: #ffffff !important;
          border-color: #dbe3ee !important;
        }

        html[data-theme='light'] .series-detail-screen .modal-header,
        [data-theme='light'] .series-detail-screen .modal-header {
          background-color: #ffffff !important;
          border-bottom-color: #dbe3ee !important;
        }

        html[data-theme='light'] .series-detail-screen .modal-section h3,
        [data-theme='light'] .series-detail-screen .modal-section h3 {
          color: #64748b !important;
        }

        html[data-theme='light'] .series-detail-screen .modal-section p,
        [data-theme='light'] .series-detail-screen .modal-section p {
          color: #334155 !important;
        }

        html[data-theme='light'] .series-detail-screen .btn-report,
        [data-theme='light'] .series-detail-screen .btn-report {
          background-color: #f8fafc !important;
          border-color: #cbd5e1 !important;
          color: #64748b !important;
        }

        .series-detail-screen * {
          box-sizing: border-box;
        }

        .series-detail-screen h1,
        .series-detail-screen h2,
        .series-detail-screen h3,
        .series-detail-screen p,
        .series-detail-screen ul {
          margin: 0;
        }

        .series-detail-screen a {
          color: inherit;
          text-decoration: none;
        }

        .series-detail-screen .container {
          align-items: flex-start;
          display: flex;
          flex-direction: column;
          gap: 25px;
          max-width: 1440px;
          position: relative;
          width: 80%;
          z-index: 2;
          margin: 0 auto;
        }

        .series-detail-screen .detail-main {
          align-items: flex-start;
          display: flex;
          gap: 25px;
          min-width: 0;
          width: 100%;
        }

        .series-detail-screen .mobile-bg-blur,
        .series-detail-screen .mobile-stats,
        .series-detail-screen .mobile-top-cover {
          display: none;
        }

        .series-detail-screen .left-col {
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          gap: 15px;
          width: clamp(300px, 25vw, 420px);
        }

        .series-detail-screen .cover-wrapper {
          aspect-ratio: 1748 / 2480;
          border-radius: 8px;
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.5);
          overflow: hidden;
          width: 100%;
          background: #161b22;
        }

        .series-detail-screen .cover-wrapper img {
          display: block;
          height: 100%;
          object-fit: cover;
          width: 100%;
        }

        .series-detail-screen .panel-box {
          background-color: var(--bg-panel);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          padding: 18px;
        }

        .series-detail-screen .stats-grid {
          display: flex;
          justify-content: space-between;
          text-align: center;
        }

        .series-detail-screen .stat-item {
          align-items: center;
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 6px;
        }

        .series-detail-screen .stat-item:not(:last-child) {
          border-right: 1px solid var(--border-color);
        }

        .series-detail-screen .stat-val {
          align-items: center;
          color: #fff;
          display: flex;
          font-size: 17px;
          font-weight: 700;
          gap: 6px;
        }

        .series-detail-screen .detail-icon {
          display: block;
          flex: 0 0 auto;
          height: auto;
          object-fit: contain;
        }

        .series-detail-screen .stat-val .icon-bookmark,
        .series-detail-screen .stat-val .icon-rating {
          height: 18px;
          width: 18px;
        }

        .series-detail-screen .stat-val .icon-views {
          height: 16px;
          width: 24px;
        }

        .series-detail-screen .stat-val.yellow {
          color: var(--primary-yellow);
        }

        .series-detail-screen .stat-val.green {
          color: #4ade80;
        }

        .series-detail-screen .stat-val.blue {
          color: #60a5fa;
        }

        .series-detail-screen .stat-label {
          color: var(--text-muted);
          font-size: 12px;
        }

        .series-detail-screen .info-grid {
          display: grid;
          gap: 15px;
          grid-template-columns: 1fr 1fr;
        }

        .series-detail-screen .info-item {
          background: var(--bg-body);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 12px;
        }

        .series-detail-screen .info-label {
          color: var(--text-muted);
          font-size: 12px;
        }

        .series-detail-screen .info-val {
          align-items: center;
          display: flex;
          font-size: 14px;
          font-weight: 600;
          gap: 5px;
        }

        .series-detail-screen .dot {
          border-radius: 50%;
          display: inline-block;
          height: 7px;
          width: 7px;
        }

        .series-detail-screen .dot.purple {
          background-color: var(--primary-purple);
        }

        .series-detail-screen .info-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .series-detail-screen .info-list-item {
          background: var(--bg-body);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          display: flex;
          font-size: 13px;
          justify-content: space-between;
          padding: 12px;
        }

        .series-detail-screen .info-list-item span {
          color: var(--text-muted);
        }

        .series-detail-screen .tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .series-detail-screen .tag {
          background-color: transparent;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          color: var(--text-main);
          cursor: pointer;
          font-size: 12px;
          padding: 6px 12px;
          transition: all 0.2s ease;
        }

        .series-detail-screen .tag:hover {
          border-color: var(--primary-purple);
          color: var(--primary-purple);
        }

        .series-detail-screen .right-col {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 20px;
          min-width: 0;
        }

        .series-detail-screen .top-header {
          background-color: var(--bg-panel);
          border-radius: 8px;
          padding: 25px;
          border: 1px solid var(--border-color);
        }

        .series-detail-screen .series-title {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 12px;
          overflow-wrap: anywhere;
          line-height: 1.25;
        }

        .series-detail-screen .sub-header {
          align-items: center;
          color: var(--text-muted);
          display: flex;
          flex-wrap: wrap;
          font-size: 13px;
          gap: 12px;
          margin-bottom: 18px;
        }

        .series-detail-screen .alternative-title {
          color: var(--text-muted);
          font-size: 13px;
          line-height: 1.5;
          margin-bottom: 12px;
          overflow-wrap: anywhere;
        }

        .series-detail-screen .rank-badge {
          align-items: center;
          background-color: #10b981;
          border-radius: 4px;
          color: #fff;
          display: inline-flex;
          flex-shrink: 0;
          font-size: 12px;
          font-weight: 700;
          gap: 5px;
          padding: 3px 10px;
        }

        .series-detail-screen .rank-badge .icon-rank {
          height: 12px;
          width: 19px;
        }

        .series-detail-screen .synopsis {
          color: #d1d5db;
          font-size: 15px;
          line-height: 1.6;
          margin-bottom: 10px;
        }

        .series-detail-screen .synopsis-mobile {
          display: none;
        }

        .series-detail-screen .show-more {
          background: transparent;
          border: 0;
          color: var(--primary-purple);
          cursor: pointer;
          display: block;
          font-size: 13px;
          font-weight: 700;
          margin-left: auto;
          padding: 4px 0;
        }

        .series-detail-screen .action-buttons {
          display: flex;
          gap: 15px;
        }

        .series-detail-screen .btn {
          align-items: center;
          border: 0;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          flex: 1;
          font-size: 15px;
          font-weight: 600;
          gap: 8px;
          justify-content: center;
          padding: 14px;
          transition: all 0.2s ease;
          text-decoration: none;
        }

        .series-detail-screen .btn .icon-bookmark {
          height: 20px;
          width: 20px;
        }

        .series-detail-screen .btn .icon-views {
          height: 16px;
          width: 24px;
        }

        .series-detail-screen .btn .icon-readlist {
          height: 19px;
          width: 20px;
        }

        .series-detail-screen .btn-bookmark {
          background-color: var(--border-color);
          color: #fff;
        }

        .series-detail-screen .btn-bookmark.active {
          background-color: var(--primary-purple);
        }

        .series-detail-screen .btn-first {
          background-color: #e5e7eb;
          color: #111;
        }

        .series-detail-screen .btn-first:hover {
          background-color: #f3f4f6;
          transform: translateY(-1px);
        }

        .series-detail-screen .chapters-section {
          background-color: var(--bg-panel);
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          padding: 20px 0;
          border: 1px solid var(--border-color);
        }

        .series-detail-screen .chapters-header {
          align-items: center;
          display: flex;
          justify-content: space-between;
          margin-bottom: 15px;
          padding: 0 20px;
        }

        .series-detail-screen .chapters-header h2 {
          font-size: 17px;
          font-weight: 700;
        }

        .series-detail-screen .btn-sort {
          background-color: var(--bg-panel-light);
          border: 1px solid var(--border-color);
          border-radius: 4px;
          color: #fff;
          cursor: pointer;
          font-size: 13px;
          padding: 8px 14px;
          font-weight: 600;
        }

        .series-detail-screen .search-container {
          margin-bottom: 15px;
          padding: 0 20px;
          display: block;
        }

        .series-detail-screen .search-input {
          background-color: var(--bg-body);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          color: #fff;
          font-size: 15px;
          outline: none;
          padding: 14px 15px;
          width: 100%;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }

        .series-detail-screen .search-input:focus {
          border-color: var(--primary-purple);
        }

        .series-detail-screen .chapter-list {
          list-style: none;
          max-height: 400px;
          overflow-y: auto;
          padding: 0 5px 0 0;
        }

        .series-detail-screen .chapter-item {
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          justify-content: space-between;
          padding: 12px 18px;
          gap: 12px;
          transition: background-color 0.15s ease;
        }

        .series-detail-screen .chapter-item:hover {
          background-color: rgba(255, 127, 0, 0.08);
        }

        .series-detail-screen .chapter-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          flex: 1;
        }

        .series-detail-screen .chapter-thumb-wrapper {
          position: relative;
          width: 68px;
          height: 44px;
          border-radius: 6px;
          overflow: hidden;
          background-color: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          flex-shrink: 0;
        }

        .series-detail-screen .chapter-thumb-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.25s ease;
        }

        .series-detail-screen .chapter-item:hover .chapter-thumb-img {
          transform: scale(1.08);
        }

        .series-detail-screen .chapter-main-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
          flex: 1;
        }

        .series-detail-screen .chapter-title {
          color: #fff;
          font-size: 14.5px;
          font-weight: 700;
          white-space: nowrap;
          overflow: visible;
        }

        .series-detail-screen .chapter-subtitle {
          font-size: 11.5px;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .series-detail-screen .chapter-item.is-read .chapter-title {
          color: #ff7f00;
        }

        .series-detail-screen .chapter-meta {
          align-items: center;
          display: flex;
          gap: 12px;
          flex-shrink: 0;
        }

        .series-detail-screen .chapter-date,
        .series-detail-screen .chapter-views {
          color: var(--text-muted);
          font-size: 12.5px;
          white-space: nowrap;
        }

        .series-detail-screen .chapter-views {
          align-items: center;
          display: flex;
          gap: 5px;
        }

        .series-detail-screen .chapter-views .icon-views {
          height: 12px;
          width: 18px;
        }

        .series-detail-screen .chapter-date {
          text-align: right;
          width: auto;
          min-width: 70px;
        }

        .series-detail-screen .chapter-download-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-muted, #9ca3af);
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .series-detail-screen .chapter-download-action-btn:hover {
          background: rgba(255, 127, 0, 0.2);
          border-color: rgba(255, 127, 0, 0.5);
          color: #ff7f00;
          transform: scale(1.08);
        }

        .series-detail-screen .detail-comments {
          background: #0a0a0c;
          border-radius: 8px;
          min-width: 0;
          padding: 20px;
          width: 100%;
          border: 1px solid var(--border-color);
        }

        html[data-theme='light'] .series-detail-screen .detail-comments,
        [data-theme='light'] .series-detail-screen .detail-comments {
          background: #ffffff;
        }

        /* Modal Overlay */
        .series-detail-screen .modal-overlay {
          align-items: center;
          backdrop-filter: blur(5px);
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          height: 100%;
          justify-content: center;
          left: 0;
          padding: 20px;
          position: fixed;
          top: 0;
          width: 100%;
          z-index: 1000;
        }

        .series-detail-screen .modal-content {
          background-color: var(--bg-panel);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          max-height: 90vh;
          max-width: 450px;
          overflow-y: auto;
          width: 100%;
        }

        .series-detail-screen .modal-header {
          align-items: center;
          background-color: var(--bg-panel);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          justify-content: space-between;
          padding: 15px 20px;
          position: sticky;
          top: 0;
          z-index: 5;
        }

        .series-detail-screen .close-btn {
          background: none;
          border: 0;
          color: #fff;
          cursor: pointer;
          font-size: 24px;
          line-height: 1;
        }

        .series-detail-screen .modal-body {
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding: 20px;
        }

        .series-detail-screen .modal-hero {
          align-items: flex-start;
          display: flex;
          gap: 15px;
        }

        .series-detail-screen .modal-hero > .modal-cover {
          aspect-ratio: 1748 / 2480;
          border-radius: 6px;
          flex: 0 0 80px;
          object-fit: cover;
          width: 80px;
        }

        .series-detail-screen .modal-hero-info {
          flex: 1;
          min-width: 0;
        }

        .series-detail-screen .modal-hero h2 {
          font-size: 18px;
          line-height: 1.3;
          margin-bottom: 8px;
          overflow-wrap: anywhere;
        }

        .series-detail-screen .modal-badges {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .series-detail-screen .modal-section h3 {
          color: var(--text-muted);
          font-size: 12px;
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .series-detail-screen .modal-section p {
          color: #d1d5db;
          font-size: 13px;
          line-height: 1.6;
        }

        .series-detail-screen .btn-report {
          background: transparent;
          border: 1px solid var(--border-color);
          border-radius: 6px;
          color: var(--text-muted);
          padding: 12px;
          width: 100%;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }

        .series-detail-screen .btn-report:hover {
          border-color: #ef4444;
          color: #ef4444;
        }

        /* ================= RESPONSIVE QUERIES ================= */
        @media (max-width: 1199px) {
          .series-detail-screen {
            display: block;
            padding: 0;
            position: relative;
          }

          .series-detail-screen .container {
            gap: 0;
            padding: 0;
            width: 100%;
          }

          .series-detail-screen .detail-main {
            flex-direction: column;
            gap: 0;
            width: 100%;
          }

          .series-detail-screen .left-col {
            display: none;
          }

          .series-detail-screen .mobile-bg-blur {
            display: block;
            height: 350px;
            left: 0;
            mask-image: linear-gradient(180deg, #000 40%, transparent);
            -webkit-mask-image: linear-gradient(180deg, #000 40%, transparent);
            overflow: hidden;
            position: absolute;
            top: 0;
            width: 100%;
          }

          .series-detail-screen .mobile-bg-blur img {
            filter: blur(25px) brightness(0.4);
            height: calc(100% + 50px);
            inset: -25px;
            max-width: none;
            object-fit: cover;
            position: absolute;
            width: calc(100% + 50px);
          }

          .series-detail-screen .right-col {
            gap: 15px;
            margin: 0 auto;
            max-width: 960px;
            padding: 15px;
            width: 100%;
            z-index: 2;
          }

          .series-detail-screen .mobile-top-cover {
            display: flex;
            justify-content: center;
            margin: 40px 0 20px;
          }

          .series-detail-screen .mobile-top-cover img {
            aspect-ratio: 1748 / 2480;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.6);
            width: 180px;
            object-fit: cover;
          }

          .series-detail-screen .top-header {
            background: transparent;
            padding: 0;
            border: 0;
          }

          .series-detail-screen .series-title {
            font-size: 24px;
          }

          .series-detail-screen .mobile-stats {
            display: flex;
            flex-direction: column;
            gap: 15px;
            margin-top: 15px;
          }

          .series-detail-screen .mobile-stats .panel-box {
            backdrop-filter: blur(10px);
            background: rgba(22, 21, 26, 0.8);
            padding: 15px;
          }

          .series-detail-screen .action-buttons {
            flex-wrap: wrap;
            margin-top: 0;
          }

          .series-detail-screen .btn-bookmark {
            flex: 0 0 100%;
            margin-bottom: 5px;
          }

          .series-detail-screen .chapters-section {
            background: transparent;
            padding: 0;
            border: 0;
          }

          .series-detail-screen .detail-comments {
            background: #0a0a0c;
            margin: 24px 0 0;
            padding: 0 0 36px;
            width: 100%;
            border: 0;
          }

          .series-detail-screen .chapters-header,
          .series-detail-screen .search-container {
            padding: 0;
          }
        }

        @media (max-width: 992px) {
          .series-detail-screen .synopsis-desktop {
            display: none;
          }

          .series-detail-screen .synopsis-mobile {
            display: block;
          }
        }

        @media (min-width: 600px) and (max-width: 1199px) {
          .series-detail-screen .right-col {
            gap: 20px;
            padding: 24px;
          }

          .series-detail-screen .mobile-top-cover {
            margin-top: 48px;
          }

          .series-detail-screen .mobile-top-cover img {
            width: 210px;
          }

          .series-detail-screen .chapters-section,
          .series-detail-screen .detail-comments,
          .series-detail-screen .top-header {
            border-radius: 10px;
          }

          .series-detail-screen .top-header {
            background: var(--bg-panel);
            padding: 24px;
            border: 1px solid var(--border-color);
          }

          .series-detail-screen .chapters-section {
            background: var(--bg-panel);
            padding: 20px 0;
            border: 1px solid var(--border-color);
          }

          .series-detail-screen .chapters-header,
          .series-detail-screen .search-container {
            padding-inline: 20px;
          }

          .series-detail-screen .detail-comments {
            background: #0a0a0c;
            padding: 24px;
            border: 1px solid var(--border-color);
          }
        }

        @media (max-width: 599px) {
          .series-detail-screen .modal-overlay {
            align-items: flex-end;
            padding: 0;
          }

          .series-detail-screen .modal-content {
            border-bottom: 0;
            border-radius: 16px 16px 0 0;
            max-height: calc(100dvh - env(safe-area-inset-top));
            max-width: none;
            padding-bottom: env(safe-area-inset-bottom);
          }

          .series-detail-screen .chapter-item {
            padding: 10px 14px;
            gap: 10px;
          }

          .series-detail-screen .chapter-thumb-wrapper {
            width: 56px;
            height: 38px;
            border-radius: 5px;
          }

          .series-detail-screen .chapter-left {
            gap: 10px;
          }

          .series-detail-screen .chapter-title {
            font-size: 13.5px;
          }

          .series-detail-screen .chapter-meta {
            flex-direction: column;
            align-items: flex-end;
            gap: 2px;
          }

          .series-detail-screen .chapter-date {
            font-size: 11px;
            min-width: unset;
            width: auto;
          }

          .series-detail-screen .chapter-views {
            font-size: 11px;
          }
        }

        @media (max-width: 360px) {
          .series-detail-screen .right-col {
            padding-inline: 12px;
          }

          .series-detail-screen .action-buttons .btn {
            flex-basis: 100%;
          }

          .series-detail-screen .chapter-item {
            gap: 10px;
            padding-inline: 12px;
          }

          .series-detail-screen .chapter-date {
            width: auto;
          }
        }
      `}</style>
    </main>
  );
}
