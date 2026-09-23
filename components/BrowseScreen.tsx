'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Plus,
  ChevronDown,
  X,
  Check,
  CircleCheck,
  Bookmark,
  ArrowUpWideNarrow,
  ArrowDownWideNarrow,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Series, Genre, SeriesListResponse } from '@/lib/types';

interface BrowseScreenProps {
  initialSeries: Series[];
  genres: Genre[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
  };
}

const SORT_OPTIONS = [
  { label: 'Latest Update', value: 'latest', defaultOrder: 'desc' },
  { label: 'Popular', value: 'totalViews', defaultOrder: 'desc' },
  { label: 'Rating', value: 'rating', defaultOrder: 'desc' },
  { label: 'A-Z', value: 'title', defaultOrder: 'asc' },
];

const STATUS_OPTIONS = ['All', 'Ongoing', 'Completed', 'Hiatus', 'Canceled'];
const FORMAT_OPTIONS = ['All', 'Manhwa', 'Manhua', 'Manga'];
const TYPE_OPTIONS = ['All', 'Project', 'Mirror'];

export default function BrowseScreen({ initialSeries, genres, meta }: BrowseScreenProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Active query parameters
  const currentSort = searchParams.get('sort') || 'latest';
  const currentSortOrder = searchParams.get('sortOrder') || 'desc';
  const currentStatus = searchParams.get('status') || 'All';
  const currentFormat = searchParams.get('format') || 'All';
  const currentType = searchParams.get('type') || 'All';
  const currentGenreIds = searchParams.get('genreIds') || '';
  const currentTitle = searchParams.get('title') || '';
  const currentMinChap = Number(searchParams.get('minimumChapters')) || 0;
  const currentPage = Number(searchParams.get('page')) || 1;

  // Local state for UI
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [openMobileDropdown, setOpenMobileDropdown] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(currentTitle);
  const [genreSearch, setGenreSearch] = useState('');
  const [minChapInput, setMinChapInput] = useState(currentMinChap > 0 ? String(currentMinChap) : '');
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<Set<string>>(new Set());

  const containerRef = useRef<HTMLDivElement>(null);

  // Sync search input if URL changes
  useEffect(() => {
    setSearchInput(currentTitle);
  }, [currentTitle]);

  // Load bookmarks
  useEffect(() => {
    try {
      const stored = localStorage.getItem('galeri_bookmarks');
      if (stored) {
        const list = JSON.parse(stored);
        setBookmarkedSlugs(new Set(list.map((item: any) => item.slug)));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setOpenMobileDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter Updater
  const updateFilter = (updates: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === '' || val === 'All' || val === 'all' || val === 0) {
        params.delete(key);
      } else {
        params.set(key, String(val));
      }
    });

    // Reset page to 1 whenever filters change (except when explicitly setting page)
    if (!('page' in updates)) {
      params.delete('page');
    }

    router.push(`/browse?${params.toString()}`);
  };

  // Genre selection handler (multi-select)
  const selectedGenres = new Set(
    currentGenreIds ? currentGenreIds.split(',').map((id) => String(id.trim())) : []
  );

  const toggleGenre = (genreId?: number | string) => {
    if (!genreId) return;
    const strId = String(genreId);
    const nextSet = new Set(selectedGenres);
    if (nextSet.has(strId)) {
      nextSet.delete(strId);
    } else {
      nextSet.add(strId);
    }
    const val = nextSet.size > 0 ? Array.from(nextSet).join(',') : null;
    updateFilter({ genreIds: val });
  };

  // Bookmark Toggle
  const toggleBookmark = (series: Series) => {
    const data = series.data || {};
    const slug = data.slug || String(series.id);
    try {
      const stored = localStorage.getItem('galeri_bookmarks');
      let list = stored ? JSON.parse(stored) : [];
      const nextSet = new Set(bookmarkedSlugs);

      if (nextSet.has(slug)) {
        list = list.filter((item: any) => item.slug !== slug);
        nextSet.delete(slug);
      } else {
        list.unshift({
          id: series.id,
          slug: slug,
          title: data.title,
          coverImage: data.coverImage,
          format: data.format,
          rating: data.rating,
          savedAt: Date.now(),
        });
        nextSet.add(slug);
      }

      localStorage.setItem('galeri_bookmarks', JSON.stringify(list));
      setBookmarkedSlugs(nextSet);
    } catch (e) {
      console.error(e);
    }
  };

  // Helper flag image
  const getFlagUrl = (format?: string) => {
    const fmt = (format || 'manga').toLowerCase();
    if (fmt === 'manhwa') return '/flag/south-korea.png';
    if (fmt === 'manhua') return '/flag/china.png';
    return '/flag/japan.png';
  };

  // Active Sort Label
  const activeSortObj = SORT_OPTIONS.find((s) => s.value === currentSort) || SORT_OPTIONS[0];

  // Pagination helper
  const totalItems = meta.total || initialSeries.length;
  const pageSize = 24;
  const startItem = totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Generate page numbers array (with ellipsis if needed)
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const last = meta.lastPage;
    if (last <= 7) {
      for (let i = 1; i <= last; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(last - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < last - 2) pages.push('...');
      pages.push(last);
    }
    return pages;
  };

  return (
    <div className="browse-page">
      {/* Top Filter Container */}
      <section className="container" ref={containerRef}>
        {/* Title Header */}
        <div className="header-title">
          <h1>Browse Series</h1>
          <span className="count-badge">{totalItems.toLocaleString()} Series</span>
        </div>

        {/* Mobile Action Bar */}
        <div className="mobile-action-bar mobile-only">
          <div className="search-container">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search series..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  updateFilter({ title: searchInput });
                }
              }}
            />
          </div>
          <button
            className="mobile-filter-toggle"
            onClick={() => setSidebarOpen(true)}
            type="button"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>

        {/* Mobile Filter Drawer Overlay */}
        <button
          aria-label="Tutup filter"
          className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
          type="button"
        />

        {/* Mobile Filter Drawer */}
        <div className={`filter-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header mobile-only">
            <h2>Filters</h2>
            <button
              className="close-btn"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup filter"
              type="button"
            >
              <X size={20} />
            </button>
          </div>

          <div className="sidebar-content">
            {/* Sort (Mobile Accordion) */}
            <div className="dropdown-container">
              <button
                className={`filter-btn ${openMobileDropdown === 'sort' ? 'active-filter' : ''}`}
                onClick={() => setOpenMobileDropdown(openMobileDropdown === 'sort' ? null : 'sort')}
                type="button"
              >
                <ArrowUpDown size={15} /> {activeSortObj.label}
              </button>
              <div className={`dropdown-menu ${openMobileDropdown === 'sort' ? 'show' : ''}`}>
                <div className="sort-toggle-container">
                  <div className="sort-toggle-box">
                    <button
                      className={`sort-btn ${currentSortOrder === 'asc' ? 'active' : ''}`}
                      onClick={() => updateFilter({ sortOrder: 'asc' })}
                      type="button"
                    >
                      <ArrowUpWideNarrow size={14} /> Asc
                    </button>
                    <button
                      className={`sort-btn ${currentSortOrder === 'desc' ? 'active' : ''}`}
                      onClick={() => updateFilter({ sortOrder: 'desc' })}
                      type="button"
                    >
                      <ArrowDownWideNarrow size={14} /> Desc
                    </button>
                  </div>
                </div>
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    className={`dropdown-item ${currentSort === opt.value ? 'active' : ''}`}
                    onClick={() => {
                      updateFilter({ sort: opt.value, sortOrder: opt.defaultOrder });
                      setOpenMobileDropdown(null);
                    }}
                    type="button"
                  >
                    {opt.label}
                    {currentSort === opt.value && <CircleCheck size={16} color="var(--purple-accent)" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Status (Mobile Accordion) */}
            <div className="dropdown-container">
              <button
                className={`filter-btn ${currentStatus !== 'All' ? 'active-filter' : ''}`}
                onClick={() => setOpenMobileDropdown(openMobileDropdown === 'status' ? null : 'status')}
                type="button"
              >
                <Plus size={15} /> {currentStatus !== 'All' ? currentStatus : 'Status'}
              </button>
              <div className={`dropdown-menu ${openMobileDropdown === 'status' ? 'show' : ''}`}>
                {STATUS_OPTIONS.map((st) => (
                  <button
                    key={st}
                    className={`check-item ${currentStatus.toLowerCase() === st.toLowerCase() ? 'active bordered-active' : ''}`}
                    onClick={() => {
                      updateFilter({ status: st.toLowerCase() });
                      setOpenMobileDropdown(null);
                    }}
                    type="button"
                  >
                    <span className="custom-checkbox">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Format (Mobile Accordion) */}
            <div className="dropdown-container">
              <button
                className={`filter-btn ${currentFormat !== 'All' ? 'active-filter' : ''}`}
                onClick={() => setOpenMobileDropdown(openMobileDropdown === 'format' ? null : 'format')}
                type="button"
              >
                <Plus size={15} /> {currentFormat !== 'All' ? currentFormat : 'Format'}
              </button>
              <div className={`dropdown-menu ${openMobileDropdown === 'format' ? 'show' : ''}`}>
                {FORMAT_OPTIONS.map((fmt) => (
                  <button
                    key={fmt}
                    className={`dropdown-item ${currentFormat.toLowerCase() === fmt.toLowerCase() ? 'active' : ''}`}
                    onClick={() => {
                      updateFilter({ format: fmt.toLowerCase() });
                      setOpenMobileDropdown(null);
                    }}
                    type="button"
                  >
                    {fmt}
                    {currentFormat.toLowerCase() === fmt.toLowerCase() && (
                      <CircleCheck size={16} color="var(--purple-accent)" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Type (Mobile Accordion) */}
            <div className="dropdown-container">
              <button
                className={`filter-btn ${currentType !== 'All' ? 'active-filter' : ''}`}
                onClick={() => setOpenMobileDropdown(openMobileDropdown === 'type' ? null : 'type')}
                type="button"
              >
                <Plus size={15} /> {currentType !== 'All' ? currentType : 'Type'}
              </button>
              <div className={`dropdown-menu ${openMobileDropdown === 'type' ? 'show' : ''}`}>
                {TYPE_OPTIONS.map((t) => (
                  <button
                    key={t}
                    className={`dropdown-item ${currentType.toLowerCase() === t.toLowerCase() ? 'active' : ''}`}
                    onClick={() => {
                      updateFilter({ type: t.toLowerCase() });
                      setOpenMobileDropdown(null);
                    }}
                    type="button"
                  >
                    {t}
                    {currentType.toLowerCase() === t.toLowerCase() && (
                      <CircleCheck size={16} color="var(--purple-accent)" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Genres (Mobile Accordion) */}
            <div className="dropdown-container">
              <button
                className={`filter-btn ${selectedGenres.size > 0 ? 'active-filter' : ''}`}
                onClick={() => setOpenMobileDropdown(openMobileDropdown === 'genres' ? null : 'genres')}
                type="button"
              >
                <Plus size={15} /> Genres {selectedGenres.size > 0 ? `(${selectedGenres.size})` : ''}
              </button>
              <div className={`dropdown-menu menu-genres ${openMobileDropdown === 'genres' ? 'show' : ''}`}>
                <div className="dropdown-search-wrapper">
                  <div className="dropdown-search">
                    <Search size={14} color="var(--text-secondary)" />
                    <input
                      type="search"
                      placeholder="Search genres"
                      value={genreSearch}
                      onChange={(e) => setGenreSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="genres-grid-container">
                  {genres
                    .filter((g) =>
                      g.data?.name?.toLowerCase().includes(genreSearch.toLowerCase())
                    )
                    .map((g) => (
                      <button
                        key={g.id || g.name}
                        className={`genre-box ${selectedGenres.has(String(g.id || g.slug || g.name)) ? 'active' : ''}`}
                        onClick={() => toggleGenre(g.id || g.slug || g.name)}
                        type="button"
                      >
                        <span className="custom-checkbox">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        {g.data?.name}
                      </button>
                    ))}
                </div>
              </div>
            </div>

            {/* Minimum Chapters (Mobile Accordion) */}
            <div className="dropdown-container">
              <button
                className={`filter-btn ${currentMinChap > 0 ? 'active-filter' : ''}`}
                onClick={() => setOpenMobileDropdown(openMobileDropdown === 'chapters' ? null : 'chapters')}
                type="button"
              >
                <Plus size={15} /> {currentMinChap > 0 ? `Min ${currentMinChap} Ch.` : 'Minimum Chapters'}
              </button>
              <div className={`dropdown-menu ${openMobileDropdown === 'chapters' ? 'show' : ''}`}>
                <div className="min-chap-container">
                  <label className="min-chap-label" htmlFor="min-chap-mobile">
                    Minimum Chapters
                  </label>
                  <input
                    id="min-chap-mobile"
                    type="number"
                    min={0}
                    className="min-chap-input"
                    placeholder="e.g., 10"
                    value={minChapInput}
                    onChange={(e) => setMinChapInput(e.target.value)}
                  />
                  <p className="min-chap-desc">Show series with at least this many chapters</p>
                  <button
                    className="apply-btn"
                    onClick={() => {
                      updateFilter({ minimumChapters: Number(minChapInput) || 0 });
                      setOpenMobileDropdown(null);
                      setSidebarOpen(false);
                    }}
                    type="button"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Filter Row 1 */}
        <div className="desktop-only">
          <div className="filters-row">
            <div className="filters-left">
              {/* 1. Sort Dropdown */}
              <div className="dropdown-container">
                <button
                  className="filter-btn"
                  onClick={() => setOpenDropdown(openDropdown === 'sort' ? null : 'sort')}
                  type="button"
                >
                  <ArrowUpDown size={15} /> {activeSortObj.label}
                  <ChevronDown size={14} color="var(--text-secondary)" />
                </button>
                <div className={`dropdown-menu ${openDropdown === 'sort' ? 'show' : ''}`}>
                  <div className="sort-toggle-container">
                    <div className="sort-toggle-box">
                      <button
                        className={`sort-btn ${currentSortOrder === 'asc' ? 'active' : ''}`}
                        onClick={() => updateFilter({ sortOrder: 'asc' })}
                        type="button"
                      >
                        <ArrowUpWideNarrow size={14} /> Asc
                      </button>
                      <button
                        className={`sort-btn ${currentSortOrder === 'desc' ? 'active' : ''}`}
                        onClick={() => updateFilter({ sortOrder: 'desc' })}
                        type="button"
                      >
                        <ArrowDownWideNarrow size={14} /> Desc
                      </button>
                    </div>
                  </div>
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      className={`dropdown-item ${currentSort === opt.value ? 'active' : ''}`}
                      onClick={() => {
                        updateFilter({ sort: opt.value, sortOrder: opt.defaultOrder });
                        setOpenDropdown(null);
                      }}
                      type="button"
                    >
                      {opt.label}
                      {currentSort === opt.value && (
                        <CircleCheck size={16} color="var(--purple-accent)" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Status Dropdown */}
              <div className="dropdown-container">
                <button
                  className={`filter-btn ${currentStatus !== 'All' ? 'active-filter' : ''}`}
                  onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
                  type="button"
                >
                  <Plus size={15} /> {currentStatus !== 'All' ? currentStatus : 'Status'}
                </button>
                <div className={`dropdown-menu ${openDropdown === 'status' ? 'show' : ''}`}>
                  {STATUS_OPTIONS.map((st) => (
                    <button
                      key={st}
                      className={`check-item ${currentStatus.toLowerCase() === st.toLowerCase() ? 'active bordered-active' : ''}`}
                      onClick={() => {
                        updateFilter({ status: st.toLowerCase() });
                        setOpenDropdown(null);
                      }}
                      type="button"
                    >
                      <span className="custom-checkbox">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Format Dropdown */}
              <div className="dropdown-container">
                <button
                  className={`filter-btn ${currentFormat !== 'All' ? 'active-filter' : ''}`}
                  onClick={() => setOpenDropdown(openDropdown === 'format' ? null : 'format')}
                  type="button"
                >
                  <Plus size={15} /> {currentFormat !== 'All' ? currentFormat : 'Format'}
                </button>
                <div className={`dropdown-menu ${openDropdown === 'format' ? 'show' : ''}`}>
                  {FORMAT_OPTIONS.map((fmt) => (
                    <button
                      key={fmt}
                      className={`dropdown-item ${currentFormat.toLowerCase() === fmt.toLowerCase() ? 'active' : ''}`}
                      onClick={() => {
                        updateFilter({ format: fmt.toLowerCase() });
                        setOpenDropdown(null);
                      }}
                      type="button"
                    >
                      {fmt}
                      {currentFormat.toLowerCase() === fmt.toLowerCase() && (
                        <CircleCheck size={16} color="var(--purple-accent)" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Search Box */}
            <div className="search-container desktop-only">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search series..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    updateFilter({ title: searchInput });
                  }
                }}
              />
            </div>
          </div>

          {/* Desktop Filter Row 2 */}
          <div className="filters-row second-row">
            <div className="filters-left">
              {/* 4. Type Dropdown */}
              <div className="dropdown-container">
                <button
                  className={`filter-btn ${currentType !== 'All' ? 'active-filter' : ''}`}
                  onClick={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
                  type="button"
                >
                  <Plus size={15} /> {currentType !== 'All' ? currentType : 'Type'}
                </button>
                <div className={`dropdown-menu ${openDropdown === 'type' ? 'show' : ''}`}>
                  {TYPE_OPTIONS.map((t) => (
                    <button
                      key={t}
                      className={`dropdown-item ${currentType.toLowerCase() === t.toLowerCase() ? 'active' : ''}`}
                      onClick={() => {
                        updateFilter({ type: t.toLowerCase() });
                        setOpenDropdown(null);
                      }}
                      type="button"
                    >
                      {t}
                      {currentType.toLowerCase() === t.toLowerCase() && (
                        <CircleCheck size={16} color="var(--purple-accent)" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Genres Dropdown */}
              <div className="dropdown-container">
                <button
                  className={`filter-btn ${selectedGenres.size > 0 ? 'active-filter' : ''}`}
                  onClick={() => setOpenDropdown(openDropdown === 'genres' ? null : 'genres')}
                  type="button"
                >
                  <Plus size={15} /> Genres {selectedGenres.size > 0 ? `(${selectedGenres.size})` : ''}
                </button>
                <div className={`dropdown-menu menu-genres ${openDropdown === 'genres' ? 'show' : ''}`}>
                  <div className="dropdown-search-wrapper">
                    <div className="dropdown-search">
                      <Search size={14} color="var(--text-secondary)" />
                      <input
                        type="search"
                        placeholder="Search genres"
                        value={genreSearch}
                        onChange={(e) => setGenreSearch(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="genres-grid-container">
                    {genres
                      .filter((g) =>
                        g.data?.name?.toLowerCase().includes(genreSearch.toLowerCase())
                      )
                      .map((g) => (
                        <button
                          key={g.id || g.name}
                          className={`genre-box ${selectedGenres.has(String(g.id || g.slug || g.name)) ? 'active' : ''}`}
                          onClick={() => toggleGenre(g.id || g.slug || g.name)}
                          type="button"
                        >
                          <span className="custom-checkbox">
                            <Check size={12} strokeWidth={3} />
                          </span>
                          {g.data?.name}
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              {/* 6. Minimum Chapters Dropdown */}
              <div className="dropdown-container">
                <button
                  className={`filter-btn ${currentMinChap > 0 ? 'active-filter' : ''}`}
                  onClick={() => setOpenDropdown(openDropdown === 'chapters' ? null : 'chapters')}
                  type="button"
                >
                  <Plus size={15} /> {currentMinChap > 0 ? `Min ${currentMinChap} Ch.` : 'Minimum Chapters'}
                </button>
                <div className={`dropdown-menu ${openDropdown === 'chapters' ? 'show' : ''}`}>
                  <div className="min-chap-container">
                    <label className="min-chap-label" htmlFor="min-chap-desktop">
                      Minimum Chapters
                    </label>
                    <input
                      id="min-chap-desktop"
                      type="number"
                      min={0}
                      className="min-chap-input"
                      placeholder="e.g., 10"
                      value={minChapInput}
                      onChange={(e) => setMinChapInput(e.target.value)}
                    />
                    <p className="min-chap-desc">Show series with at least this many chapters</p>
                    <button
                      className="apply-btn"
                      onClick={() => {
                        updateFilter({ minimumChapters: Number(minChapInput) || 0 });
                        setOpenDropdown(null);
                      }}
                      type="button"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Series Grid (Voratoon 1:1 Cards) */}
      <section className="series-grid" aria-label="Daftar series">
        {initialSeries.map((series) => {
          const data = series.data || {};
          const slug = data.slug || String(series.id);
          const title = data.title || 'Untitled';
          const format = (data.format || 'manga').toLowerCase();
          const flagSrc = getFlagUrl(format);
          const status = (data.status || 'ongoing').toLowerCase();
          const latestChapter = series.chapters?.[0]?.chapterIndex || data.totalChapters;
          const isBookmarked = bookmarkedSlugs.has(slug);

          return (
            <article className="card" key={series.id}>
              {/* Poster Image */}
              <Link href={`/series/${encodeURIComponent(slug)}`} className="card-image-wrapper">
                <img
                  src={data.coverImage || 'https://placehold.co/300x420/111827/ff7f00?text=No+Cover'}
                  alt={title}
                  className="cover-img"
                  loading="lazy"
                />
                <img
                  src={flagSrc}
                  className="comic-type-flag"
                  alt={`Flag ${format}`}
                />
              </Link>

              {/* Content */}
              <div className="card-content">
                <Link href={`/series/${encodeURIComponent(slug)}`} className="card-title">
                  {title}
                </Link>

                <div className="card-meta">
                  <span className="tag tag-chapters">
                    {latestChapter ? `Ch. ${latestChapter}` : 'Detail'}
                  </span>
                  <span className="tag tag-status" data-status-tone={status}>
                    <span className="series-status_dot" />
                    <span style={{ textTransform: 'capitalize' }}>{status}</span>
                  </span>
                </div>

                <button
                  className={`bookmark-btn ${isBookmarked ? 'bookmarked' : ''}`}
                  onClick={() => toggleBookmark(series)}
                  type="button"
                >
                  <Bookmark
                    size={15}
                    fill={isBookmarked ? 'currentColor' : 'none'}
                  />
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Empty State */}
      {initialSeries.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <h3 style={{ fontSize: '18px', color: 'var(--text-primary)', marginBottom: '8px' }}>
            Series tidak ditemukan
          </h3>
          <p style={{ fontSize: '14px' }}>Coba ubah kata kunci atau filter yang dipilih.</p>
        </div>
      )}

      {/* Pagination Block (Voratoon 1:1) */}
      {meta.lastPage > 1 && (
        <div className="pagination_paginationBlock__rYkJI">
          <div className="pagination_pagination__Rwdiw">
            {/* Prev Page Button */}
            <button
              className="pagination_button__tjc30"
              disabled={currentPage <= 1}
              onClick={() => updateFilter({ page: currentPage - 1 })}
              aria-label="Previous Page"
              type="button"
            >
              <ChevronLeft size={16} />
            </button>

            {/* Page Number Buttons */}
            {getPageNumbers().map((p, idx) => {
              if (p === '...') {
                return (
                  <span key={`ellipsis-${idx}`} className="pagination_ellipsis__k0MCA">
                    ...
                  </span>
                );
              }
              const pageNum = Number(p);
              return (
                <button
                  key={`page-${pageNum}`}
                  className={`pagination_button__tjc30 ${pageNum === currentPage ? 'pagination_active__JLghW' : ''}`}
                  onClick={() => updateFilter({ page: pageNum })}
                  type="button"
                >
                  {pageNum}
                </button>
              );
            })}

            {/* Next Page Button */}
            <button
              className="pagination_button__tjc30"
              disabled={currentPage >= meta.lastPage}
              onClick={() => updateFilter({ page: currentPage + 1 })}
              aria-label="Next Page"
              type="button"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <p className="pagination_summary__CCMI7">
            Showing {startItem} - {endItem} of {totalItems.toLocaleString()} series
          </p>
        </div>
      )}
    </div>
  );
}
