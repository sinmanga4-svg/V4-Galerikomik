'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2, Star, BookOpen, ArrowRight } from 'lucide-react';
import { Series } from '@/lib/types';
import { normalizeManga } from '@/lib/api';
import { useTheme } from './ThemeProvider';

export default function NavbarSearch() {
  const router = useRouter();
  const { theme } = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Series[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  // Debounced search query
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const handler = setTimeout(async () => {
      try {
        const res = await fetch(`/api/shinigami/search/${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        const rawItems = Array.isArray(data?.data) ? data.data : [];
        setResults(rawItems.slice(0, 6).map(normalizeManga));
      } catch (err) {
        console.error('Error fetching search suggestions:', err);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  // Outside click listener to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
        if (isMobileExpanded && !query.trim()) {
          setIsMobileExpanded(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileExpanded, query]);

  // Shortcut Ctrl/Cmd + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsDropdownOpen(true);
      } else if (e.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsMobileExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsDropdownOpen(false);
      setIsMobileExpanded(false);
      router.push(`/browse?title=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleSelectResult = (slug: string) => {
    setIsDropdownOpen(false);
    setIsMobileExpanded(false);
    setQuery('');
    router.push(`/series/${slug}`);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    inputRef.current?.focus();
    mobileInputRef.current?.focus();
  };

  return (
    <div className="navbar-search-wrapper" ref={containerRef}>
      {/* DESKTOP INLINE SEARCH BAR */}
      <form onSubmit={handleSearchSubmit} className="desktop-search-form">
        <div className={`search-input-box ${isDropdownOpen ? 'focused' : ''}`}>
          <Search size={15} className="search-icon-inside" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsDropdownOpen(true);
            }}
            onFocus={() => setIsDropdownOpen(true)}
            placeholder="Cari komik..."
            className="navbar-search-input"
            autoComplete="off"
            aria-label="Cari judul komik"
          />

          {isLoading ? (
            <Loader2 size={14} className="search-spinner" />
          ) : query ? (
            <button
              type="button"
              onClick={handleClear}
              className="search-clear-btn"
              title="Hapus teks"
              aria-label="Hapus teks"
            >
              <X size={13} />
            </button>
          ) : (
            <kbd className="search-kbd-badge">Ctrl K</kbd>
          )}
        </div>
      </form>

      {/* MOBILE SEARCH TRIGGER BUTTON (Visible only on <= 768px when not expanded) */}
      {!isMobileExpanded && (
        <button
          type="button"
          onClick={() => {
            setIsMobileExpanded(true);
            setIsDropdownOpen(true);
            setTimeout(() => mobileInputRef.current?.focus(), 80);
          }}
          className="mobile-search-trigger-btn"
          title="Cari komik"
          aria-label="Buka pencarian"
        >
          <Search size={16} />
        </button>
      )}

      {/* MOBILE EXPANDED SEARCH OVERLAY (Inline inside header bar, not a modal backdrop!) */}
      {isMobileExpanded && (
        <div className="mobile-search-bar-inline">
          <form onSubmit={handleSearchSubmit} className="mobile-search-form">
            <Search size={16} className="mobile-search-icon" />
            <input
              ref={mobileInputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsDropdownOpen(true);
              }}
              onFocus={() => setIsDropdownOpen(true)}
              placeholder="Cari manga, manhwa..."
              className="mobile-search-input"
              autoComplete="off"
            />
            {isLoading && <Loader2 size={15} className="search-spinner" />}
            {query && (
              <button type="button" onClick={handleClear} className="mobile-clear-btn">
                <X size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsMobileExpanded(false);
                setIsDropdownOpen(false);
              }}
              className="mobile-close-btn"
              aria-label="Tutup pencarian"
            >
              Batal
            </button>
          </form>
        </div>
      )}

      {/* LIVE AUTOCOMPLETE DROPDOWN (Directly beneath the search bar) */}
      {isDropdownOpen && query.trim().length > 0 && (
        <div className="search-results-dropdown">
          {isLoading && results.length === 0 ? (
            <div className="search-status-box">
              <Loader2 size={18} className="search-spinner-lg" />
              <span>Mencari komik...</span>
            </div>
          ) : results.length > 0 ? (
            <div className="results-list">
              <div className="results-header">Hasil Pencarian</div>
              {results.map((series) => {
                const data = series.data || {};
                const slug = data.slug || String(series.id);
                return (
                  <div
                    key={series.id}
                    onClick={() => handleSelectResult(slug)}
                    className="result-item"
                  >
                    <img
                      src={data.coverImage}
                      alt={data.title}
                      className="result-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/og-thumb.jpg';
                      }}
                    />
                    <div className="result-info">
                      <div className="result-title">{data.title}</div>
                      <div className="result-meta">
                        {data.format && (
                          <span className={`result-badge ${data.format.toLowerCase()}`}>
                            {data.format}
                          </span>
                        )}
                        {data.rating && (
                          <span className="result-rating">
                            <Star size={11} fill="#fbbf24" color="#fbbf24" />
                            {data.rating}
                          </span>
                        )}
                        {data.totalChapters && (
                          <span className="result-ch">
                            {data.totalChapters} Ch
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              <Link
                href={`/browse?title=${encodeURIComponent(query.trim())}`}
                onClick={() => {
                  setIsDropdownOpen(false);
                  setIsMobileExpanded(false);
                }}
                className="view-all-results-link"
              >
                <span>Lihat semua hasil untuk &ldquo;{query.trim()}&rdquo;</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="search-status-box">
              <BookOpen size={20} color="var(--app-text-muted)" />
              <span>Tidak ada komik yang cocok</span>
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .navbar-search-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        /* Desktop Search Box */
        .desktop-search-form {
          display: block;
        }

        .search-input-box {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 36px;
          width: 210px;
          padding: 0 12px;
          border-radius: 20px;
          background: var(--app-surface-subtle, rgba(255, 255, 255, 0.05));
          border: 1px solid var(--app-border, rgba(255, 255, 255, 0.1));
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .search-input-box:hover {
          border-color: rgba(255, 127, 0, 0.4);
        }

        .search-input-box.focused {
          width: 280px;
          border-color: #ff7f00;
          background: var(--app-surface, rgba(255, 255, 255, 0.08));
          box-shadow: 0 0 0 3px rgba(255, 127, 0, 0.15);
        }

        :global(html[data-theme='light']) .search-input-box {
          background: #f1f5f9;
          border-color: #e2e8f0;
        }

        :global(html[data-theme='light']) .search-input-box.focused {
          background: #ffffff;
          border-color: #ff7f00;
          box-shadow: 0 0 0 3px rgba(255, 127, 0, 0.15);
        }

        .search-icon-inside {
          color: var(--app-text-muted, #94a3b8);
          flex-shrink: 0;
        }

        .search-input-box.focused .search-icon-inside {
          color: #ff7f00;
        }

        .navbar-search-input {
          flex: 1;
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          font-size: 0.84rem;
          color: var(--app-text, #f1f5f9);
          font-family: inherit;
        }

        :global(html[data-theme='light']) .navbar-search-input {
          color: #0f172a;
        }

        .navbar-search-input::placeholder {
          color: var(--app-text-muted, #94a3b8);
          font-size: 0.82rem;
        }

        .search-clear-btn {
          border: none;
          background: transparent;
          color: var(--app-text-muted, #94a3b8);
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 2px;
          border-radius: 50%;
        }

        .search-clear-btn:hover {
          color: #ff7f00;
        }

        .search-kbd-badge {
          font-size: 0.65rem;
          font-family: inherit;
          font-weight: 600;
          color: var(--app-text-muted, #94a3b8);
          background: rgba(255, 255, 255, 0.08);
          padding: 2px 6px;
          border-radius: 4px;
          letter-spacing: 0.3px;
          white-space: nowrap;
          border: 1px solid rgba(255, 255, 255, 0.08);
        }

        :global(html[data-theme='light']) .search-kbd-badge {
          background: #e2e8f0;
          color: #64748b;
          border: 1px solid #cbd5e1;
        }

        .search-spinner {
          color: #ff7f00;
          animation: spin 0.8s linear infinite;
        }

        .mobile-search-trigger-btn {
          display: none;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--app-surface-subtle, rgba(255, 255, 255, 0.05));
          border: 1px solid var(--app-border, rgba(255, 255, 255, 0.1));
          color: var(--app-text-muted, #94a3b8);
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
          transition: all 0.2s ease;
        }

        .mobile-search-trigger-btn:hover {
          background: rgba(255, 127, 0, 0.15);
          border-color: rgba(255, 127, 0, 0.4);
          color: #ff7f00;
        }

        :global(html[data-theme='light']) .mobile-search-trigger-btn {
          background: #f1f5f9;
          border-color: #e2e8f0;
          color: #475569;
        }

        /* Mobile Expanded Inline Header Bar */
        .mobile-search-bar-inline {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 56px;
          padding: 8px 14px;
          background: var(--app-header, rgba(10, 14, 23, 0.98));
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--app-border, rgba(255, 255, 255, 0.08));
          z-index: 999;
          display: flex;
          align-items: center;
          animation: slideDown 0.2s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        :global(html[data-theme='light']) .mobile-search-bar-inline {
          background: rgba(255, 255, 255, 0.98);
          border-bottom-color: rgba(0, 0, 0, 0.08);
        }

        .mobile-search-form {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          background: var(--app-surface-subtle, rgba(255, 255, 255, 0.06));
          border: 1.5px solid #ff7f00;
          border-radius: 20px;
          padding: 6px 12px;
          box-shadow: 0 4px 16px rgba(255, 127, 0, 0.15);
        }

        :global(html[data-theme='light']) .mobile-search-form {
          background: #f1f5f9;
        }

        .mobile-search-icon {
          color: #ff7f00;
          flex-shrink: 0;
        }

        .mobile-search-input {
          flex: 1;
          border: none;
          outline: none;
          background: transparent;
          font-size: 0.9rem;
          color: var(--app-text, #f8fafc);
        }

        :global(html[data-theme='light']) .mobile-search-input {
          color: #0f172a;
        }

        .mobile-clear-btn {
          border: none;
          background: transparent;
          color: var(--app-text-muted, #94a3b8);
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 2px;
        }

        .mobile-close-btn {
          border: none;
          background: transparent;
          color: #ff7f00;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          padding: 2px 4px;
          white-space: nowrap;
        }

        /* Dropdown Results */
        .search-results-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 380px;
          max-width: 92vw;
          background: #0f172a;
          border: 1px solid #1e293b;
          border-radius: 14px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6), 0 0 20px rgba(255, 127, 0, 0.1);
          overflow: hidden;
          z-index: 1000;
          animation: dropIn 0.2s ease;
        }

        :global(html[data-theme='light']) .search-results-dropdown {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        @keyframes dropIn {
          from {
            opacity: 0;
            transform: translateY(-6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .search-status-box {
          padding: 28px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          color: #94a3b8;
          font-size: 0.88rem;
          text-align: center;
        }

        .search-spinner-lg {
          color: #ff7f00;
          animation: spin 0.8s linear infinite;
        }

        .results-header {
          padding: 10px 14px 6px;
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #64748b;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        :global(html[data-theme='light']) .results-header {
          border-bottom: 1px solid #f1f5f9;
        }

        .results-list {
          max-height: 380px;
          overflow-y: auto;
        }

        .result-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          cursor: pointer;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          transition: background 0.15s ease;
        }

        .result-item:hover {
          background: rgba(255, 127, 0, 0.1);
        }

        :global(html[data-theme='light']) .result-item {
          border-bottom: 1px solid #f8fafc;
        }

        :global(html[data-theme='light']) .result-item:hover {
          background: #fff7ed;
        }

        .result-cover {
          width: 38px;
          height: 52px;
          border-radius: 6px;
          object-fit: cover;
          flex-shrink: 0;
          background: #1e293b;
        }

        .result-info {
          flex: 1;
          min-width: 0;
        }

        .result-title {
          font-size: 0.88rem;
          font-weight: 600;
          color: #f1f5f9;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 4px;
        }

        :global(html[data-theme='light']) .result-title {
          color: #0f172a;
        }

        .result-item:hover .result-title {
          color: #ff7f00;
        }

        .result-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .result-badge {
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          padding: 1px 6px;
          border-radius: 4px;
        }

        .result-badge.manhwa {
          background: rgba(59, 130, 246, 0.18);
          color: #60a5fa;
        }

        .result-badge.manga {
          background: rgba(239, 68, 68, 0.18);
          color: #f87171;
        }

        .result-badge.manhua {
          background: rgba(16, 185, 129, 0.18);
          color: #34d399;
        }

        .result-rating {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          font-weight: 600;
          color: #fbbf24;
        }

        .result-ch {
          color: #94a3b8;
        }

        .view-all-results-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 11px 14px;
          background: rgba(255, 127, 0, 0.08);
          color: #ff7f00;
          font-size: 0.84rem;
          font-weight: 700;
          text-decoration: none;
          transition: background 0.2s ease;
        }

        .view-all-results-link:hover {
          background: rgba(255, 127, 0, 0.18);
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 768px) {
          .desktop-search-form {
            display: none !important;
          }

          .mobile-search-trigger-btn {
            display: flex !important;
          }

          .search-results-dropdown {
            position: fixed;
            top: 60px;
            left: 12px;
            right: 12px;
            width: auto;
            max-width: none;
            max-height: 70vh;
            z-index: 1000;
          }
        }
      `}</style>
    </div>
  );
}
