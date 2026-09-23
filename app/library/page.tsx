'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Clock,
  Trash2,
  BookOpen,
  Search,
  Star,
  ExternalLink,
  Sparkles,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { BookmarkItem, HistoryItem } from '@/lib/types';

export default function LibraryPage() {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'history'>('bookmarks');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | 'manhwa' | 'manga' | 'manhua'>('all');

  useEffect(() => {
    try {
      const b = localStorage.getItem('galeri_bookmarks');
      if (b) {
        setBookmarks(JSON.parse(b));
      }

      const h = localStorage.getItem('galeri_history');
      if (h) {
        setHistory(JSON.parse(h));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const removeBookmark = (slug: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const updated = bookmarks.filter((b) => b.slug !== slug);
    setBookmarks(updated);
    localStorage.setItem('galeri_bookmarks', JSON.stringify(updated));
  };

  const removeHistoryItem = (seriesSlug: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const updated = history.filter((h) => (h.seriesSlug || h.slug) !== seriesSlug);
    setHistory(updated);
    localStorage.setItem('galeri_history', JSON.stringify(updated));
  };

  const clearHistory = () => {
    if (window.confirm('Yakin ingin menghapus semua riwayat baca?')) {
      setHistory([]);
      localStorage.removeItem('galeri_history');
    }
  };

  // Filtered bookmarks
  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((item) => {
      const matchSearch = searchQuery.trim()
        ? item.title.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      const matchFormat =
        formatFilter === 'all'
          ? true
          : (item.format || '').toLowerCase() === formatFilter;
      return matchSearch && matchFormat;
    });
  }, [bookmarks, searchQuery, formatFilter]);

  // Filtered history
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      return searchQuery.trim()
        ? item.title.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
    });
  }, [history, searchQuery]);

  return (
    <div className="library-page-container">
      {/* 1. Header Section */}
      <div className="library-header">
        <div className="library-header-text">
          <h1 className="library-main-title">Perpustakaan Saya</h1>
          <p className="library-sub-title">
            Koleksi komik favorit dan riwayat bacaan Anda tersimpan rapi di sini.
          </p>
        </div>
      </div>

      {/* 2. Top Navigation Bar: Tabs & Search Filter */}
      <div className="library-controls-bar">
        {/* Tab Buttons */}
        <div className="library-tabs-group">
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`library-tab-btn ${activeTab === 'bookmarks' ? 'active' : ''}`}
          >
            <Bookmark size={16} />
            <span>Tersimpan</span>
            <span className="tab-count-badge">{bookmarks.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`library-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          >
            <Clock size={16} />
            <span>Riwayat Baca</span>
            <span className="tab-count-badge">{history.length}</span>
          </button>
        </div>

        {/* Right Search Input & Clear actions */}
        <div className="library-actions-group">
          <div className="library-search-wrap">
            <Search size={15} className="library-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul..."
              className="library-search-input"
            />
          </div>

          {activeTab === 'history' && history.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="library-clear-btn"
              title="Hapus semua riwayat baca"
            >
              <Trash2 size={14} />
              <span>Hapus Semua</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. Format Filter Pills (Bookmarks Tab) */}
      {activeTab === 'bookmarks' && bookmarks.length > 0 && (
        <div className="library-format-filter-row">
          {(['all', 'manhwa', 'manga', 'manhua'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormatFilter(fmt)}
              className={`format-pill-btn ${formatFilter === fmt ? 'active' : ''}`}
            >
              {fmt === 'all' ? 'Semua Format' : fmt.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {/* 4. Bookmarks Tab Grid */}
      {activeTab === 'bookmarks' && (
        <>
          {filteredBookmarks.length > 0 ? (
            <div className="library-comic-grid">
              {filteredBookmarks.map((item) => {
                const formatClean = (item.format || 'manhwa').toLowerCase();
                const flagSrc =
                  formatClean === 'manhwa'
                    ? '/flag/south-korea.png'
                    : formatClean === 'manhua'
                    ? '/flag/china.png'
                    : '/flag/japan.png';

                return (
                  <div key={item.slug} className="library-card-item">
                    {/* Poster Cover */}
                    <div className="library-cover-box">
                      <Link href={`/series/${encodeURIComponent(item.slug)}`}>
                        <img
                          src={item.coverImage || 'https://placehold.co/300x420/111827/ff7f00?text=No+Cover'}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="library-cover-img"
                        />
                      </Link>

                      {/* Format Badge */}
                      <div className="library-format-tag">
                        <img src={flagSrc} alt={formatClean} className="flag-icon" />
                        <span>{formatClean.toUpperCase()}</span>
                      </div>

                      {/* Delete Bookmark Button */}
                      <button
                        type="button"
                        onClick={(e) => removeBookmark(item.slug, e)}
                        className="library-remove-btn"
                        title="Hapus dari Bookmark"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Meta info */}
                    <div className="library-card-meta">
                      <Link
                        href={`/series/${encodeURIComponent(item.slug)}`}
                        className="library-comic-title"
                        title={item.title}
                      >
                        {item.title}
                      </Link>

                      <div className="library-card-footer">
                        {item.rating && Number(item.rating) > 0 ? (
                          <div className="library-rating-pill">
                            <Star size={11} className="fill-amber-400 text-amber-400" />
                            <span>{Number(item.rating).toFixed(1)}</span>
                          </div>
                        ) : (
                          <span className="library-status-text">Tersimpan</span>
                        )}

                        <Link
                          href={`/series/${encodeURIComponent(item.slug)}`}
                          className="library-read-link"
                        >
                          <span>Baca</span>
                          <ArrowRight size={12} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="library-empty-state">
              <div className="empty-icon-wrap">
                <Bookmark size={36} color="#ff7f00" />
              </div>
              <h3 className="empty-title">
                {searchQuery ? 'Tidak ada hasil yang cocok' : 'Belum ada komik yang tersimpan'}
              </h3>
              <p className="empty-desc">
                {searchQuery
                  ? `Tidak ditemukan komik tersimpan dengan kata kunci "${searchQuery}".`
                  : 'Klik tombol Bookmark pada halaman komik untuk menyimpannya ke koleksi Anda.'}
              </p>
              <Link href="/browse" className="library-explore-btn">
                <BookOpen size={16} />
                <span>Jelajahi Komik</span>
              </Link>
            </div>
          )}
        </>
      )}

      {/* 5. History Tab List */}
      {activeTab === 'history' && (
        <>
          {filteredHistory.length > 0 ? (
            <div className="library-history-list">
              {filteredHistory.map((item) => {
                const itemSlug = item.seriesSlug || item.slug || String(item.id);
                return (
                  <div key={itemSlug} className="library-history-item">
                    <div className="history-left-wrap">
                      <Link
                        href={`/series/${encodeURIComponent(itemSlug)}`}
                        className="history-cover-wrap"
                      >
                        <img
                          src={item.coverImage || 'https://placehold.co/120x160/111827/ff7f00?text=Cover'}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="history-cover-img"
                        />
                      </Link>

                      <div className="history-info-box">
                        <Link
                          href={`/series/${encodeURIComponent(itemSlug)}`}
                          className="history-title"
                        >
                          {item.title}
                        </Link>

                        <div className="history-chapter-badge">
                          <span>Terakhir Dibaca:</span>
                          <strong className="chapter-highlight">Chapter {item.chapterIndex}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="history-actions-row">
                      <Link
                        href={`/series/${encodeURIComponent(itemSlug)}/chapter/${encodeURIComponent(String(item.chapterIndex))}`}
                        className="history-continue-btn"
                      >
                        <BookOpen size={15} />
                        <span>Lanjut Baca</span>
                      </Link>

                      <button
                        type="button"
                        onClick={(e) => removeHistoryItem(itemSlug, e)}
                        className="history-delete-single-btn"
                        title="Hapus dari riwayat"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="library-empty-state">
              <div className="empty-icon-wrap">
                <Clock size={36} color="#ff7f00" />
              </div>
              <h3 className="empty-title">
                {searchQuery ? 'Tidak ada hasil riwayat' : 'Belum ada riwayat bacaan'}
              </h3>
              <p className="empty-desc">
                {searchQuery
                  ? `Tidak ada riwayat komik dengan judul "${searchQuery}".`
                  : 'Komik dan chapter yang Anda buka akan otomatis tercatat di sini.'}
              </p>
              <Link href="/browse" className="library-explore-btn">
                <BookOpen size={16} />
                <span>Mulai Membaca</span>
              </Link>
            </div>
          )}
        </>
      )}

      {/* Scoped CSS Styles with NO Gradients */}
      <style jsx global>{`
        .library-page-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 24px 20px 80px;
          color: #f8fafc;
          font-family: var(--font-main, 'Plus Jakarta Sans', system-ui, sans-serif);
        }

        /* 1. Header */
        .library-header {
          margin-bottom: 24px;
        }

        .library-main-title {
          font-size: clamp(1.5rem, 3.5vw, 2rem);
          font-weight: 800;
          color: #f8fafc;
          margin: 0 0 6px;
          letter-spacing: -0.02em;
        }

        html[data-theme='light'] .library-main-title {
          color: #0f172a;
        }

        .library-sub-title {
          font-size: 0.92rem;
          color: #94a3b8;
          margin: 0;
          line-height: 1.5;
        }

        /* 2. Controls Bar */
        .library-controls-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          padding-bottom: 16px;
          border-bottom: 1px solid #1f2937;
          margin-bottom: 20px;
        }

        html[data-theme='light'] .library-controls-bar {
          border-color: #dbe3ee;
        }

        .library-tabs-group {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .library-tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: 12px;
          background: #111827;
          border: 1px solid #1f2937;
          color: #94a3b8;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .library-tab-btn:hover {
          background: #161f30;
          color: #f8fafc;
          border-color: #374151;
        }

        .library-tab-btn.active {
          background: #ff7f00;
          border-color: #ff7f00;
          color: #ffffff;
        }

        html[data-theme='light'] .library-tab-btn {
          background: #ffffff;
          border-color: #dbe3ee;
          color: #64748b;
        }

        html[data-theme='light'] .library-tab-btn.active {
          background: #ff7f00;
          border-color: #ff7f00;
          color: #ffffff;
        }

        .tab-count-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 2px 7px;
          border-radius: 9999px;
          font-size: 0.72rem;
          font-weight: 800;
          background: rgba(0, 0, 0, 0.25);
          color: inherit;
        }

        .library-tab-btn.active .tab-count-badge {
          background: #ffffff;
          color: #ff7f00;
        }

        .library-actions-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .library-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .library-search-icon {
          position: absolute;
          left: 12px;
          color: #64748b;
          pointer-events: none;
        }

        .library-search-input {
          height: 38px;
          padding: 0 14px 0 36px;
          border-radius: 10px;
          background: #111827;
          border: 1px solid #1f2937;
          color: #f8fafc;
          font-size: 0.85rem;
          font-family: inherit;
          outline: none;
          transition: all 0.2s ease;
          width: 180px;
        }

        .library-search-input:focus {
          border-color: #ff7f00;
          width: 220px;
        }

        html[data-theme='light'] .library-search-input {
          background: #ffffff;
          border-color: #dbe3ee;
          color: #0f172a;
        }

        .library-clear-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 38px;
          padding: 0 14px;
          border-radius: 10px;
          background: #2a1215;
          border: 1px solid #451a1d;
          color: #ef4444;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .library-clear-btn:hover {
          background: #ef4444;
          border-color: #ef4444;
          color: #ffffff;
        }

        /* 3. Format Filter Pills */
        .library-format-filter-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 24px;
          overflow-x: auto;
          padding-bottom: 4px;
        }

        .format-pill-btn {
          padding: 6px 14px;
          border-radius: 8px;
          background: #111827;
          border: 1px solid #1f2937;
          color: #94a3b8;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .format-pill-btn:hover {
          background: #161f30;
          color: #f8fafc;
        }

        .format-pill-btn.active {
          background: #1e293b;
          border-color: #ff7f00;
          color: #ff7f00;
        }

        html[data-theme='light'] .format-pill-btn {
          background: #ffffff;
          border-color: #dbe3ee;
          color: #64748b;
        }

        html[data-theme='light'] .format-pill-btn.active {
          background: #f1f5f9;
          border-color: #ff7f00;
          color: #ff7f00;
        }

        /* 4. Comic Grid for Bookmarks */
        .library-comic-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
          gap: 20px 16px;
        }

        @media (max-width: 640px) {
          .library-comic-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 14px 10px;
          }
        }

        .library-card-item {
          display: flex;
          flex-direction: column;
          background: #111827;
          border: 1px solid #1f2937;
          border-radius: 14px;
          overflow: hidden;
          transition: all 0.22s ease;
        }

        .library-card-item:hover {
          border-color: #ff7f00;
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4);
        }

        html[data-theme='light'] .library-card-item {
          background: #ffffff;
          border-color: #dbe3ee;
        }

        .library-cover-box {
          position: relative;
          width: 100%;
          aspect-ratio: 3 / 4;
          background: #0d121f;
          overflow: hidden;
        }

        .library-cover-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .library-card-item:hover .library-cover-img {
          transform: scale(1.05);
        }

        .library-format-tag {
          position: absolute;
          top: 8px;
          left: 8px;
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 3px 8px;
          border-radius: 6px;
          background: #0a0e17;
          border: 1px solid #1f2937;
          font-size: 0.68rem;
          font-weight: 800;
          color: #f8fafc;
          letter-spacing: 0.03em;
        }

        .flag-icon {
          width: 13px;
          height: 9px;
          object-fit: cover;
          border-radius: 1px;
        }

        .library-remove-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 30px;
          height: 30px;
          border-radius: 8px;
          background: rgba(17, 24, 39, 0.9);
          border: 1px solid #1f2937;
          color: #94a3b8;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .library-remove-btn:hover {
          background: #ef4444;
          border-color: #ef4444;
          color: #ffffff;
          transform: scale(1.1);
        }

        .library-card-meta {
          padding: 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex: 1;
          gap: 8px;
        }

        .library-comic-title {
          font-size: 0.92rem;
          font-weight: 700;
          color: #f8fafc;
          text-decoration: none;
          line-height: 1.35;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color 0.15s ease;
        }

        .library-comic-title:hover {
          color: #ff7f00;
        }

        html[data-theme='light'] .library-comic-title {
          color: #0f172a;
        }

        .library-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding-top: 6px;
          border-top: 1px solid #1f2937;
        }

        html[data-theme='light'] .library-card-footer {
          border-color: #f1f5f9;
        }

        .library-rating-pill {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.76rem;
          font-weight: 700;
          color: #fbbf24;
        }

        .library-status-text {
          font-size: 0.72rem;
          color: #64748b;
          font-weight: 600;
        }

        .library-read-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.76rem;
          font-weight: 700;
          color: #ff7f00;
          text-decoration: none;
          transition: transform 0.15s ease;
        }

        .library-read-link:hover {
          transform: translateX(2px);
          color: #e65c00;
        }

        /* 5. History List Items */
        .library-history-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .library-history-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 14px 18px;
          background: #111827;
          border: 1px solid #1f2937;
          border-radius: 14px;
          flex-wrap: wrap;
          transition: all 0.2s ease;
        }

        .library-history-item:hover {
          border-color: #374151;
          background: #161f30;
        }

        html[data-theme='light'] .library-history-item {
          background: #ffffff;
          border-color: #dbe3ee;
        }

        html[data-theme='light'] .library-history-item:hover {
          background: #f8fafc;
        }

        .history-left-wrap {
          display: flex;
          align-items: center;
          gap: 14px;
          min-width: 0;
          flex: 1;
        }

        .history-cover-wrap {
          width: 54px;
          height: 72px;
          border-radius: 8px;
          overflow: hidden;
          background: #0d121f;
          flex-shrink: 0;
        }

        .history-cover-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .history-info-box {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .history-title {
          font-size: 0.96rem;
          font-weight: 700;
          color: #f8fafc;
          text-decoration: none;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .history-title:hover {
          color: #ff7f00;
        }

        html[data-theme='light'] .history-title {
          color: #0f172a;
        }

        .history-chapter-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
          color: #94a3b8;
        }

        .chapter-highlight {
          color: #ff7f00;
          font-weight: 700;
        }

        .history-actions-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .history-continue-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 18px;
          border-radius: 10px;
          background: #ff7f00;
          color: #ffffff;
          font-size: 0.84rem;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .history-continue-btn:hover {
          background: #e65c00;
          transform: translateY(-1px);
        }

        .history-delete-single-btn {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: #161f30;
          border: 1px solid #1f2937;
          color: #94a3b8;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .history-delete-single-btn:hover {
          background: #ef4444;
          border-color: #ef4444;
          color: #ffffff;
        }

        /* 6. Empty State */
        .library-empty-state {
          padding: 80px 20px;
          text-align: center;
          background: #111827;
          border-radius: 16px;
          border: 1px dashed #1f2937;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        html[data-theme='light'] .library-empty-state {
          background: #ffffff;
          border-color: #dbe3ee;
        }

        .empty-icon-wrap {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          background: rgba(255, 127, 0, 0.12);
          border: 1px solid rgba(255, 127, 0, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
        }

        .empty-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: #f8fafc;
          margin: 0 0 8px;
        }

        html[data-theme='light'] .empty-title {
          color: #0f172a;
        }

        .empty-desc {
          font-size: 0.88rem;
          color: #94a3b8;
          margin: 0 0 24px;
          max-width: 440px;
          line-height: 1.5;
        }

        .library-explore-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 24px;
          border-radius: 12px;
          background: #ff7f00;
          color: #ffffff;
          font-size: 0.88rem;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .library-explore-btn:hover {
          background: #e65c00;
          transform: translateY(-2px);
        }

        @media (max-width: 640px) {
          .library-page-container {
            padding: 16px 12px 70px;
          }

          .library-controls-bar {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
          }

          .library-tabs-group {
            width: 100%;
          }

          .library-tab-btn {
            flex: 1;
            justify-content: center;
          }

          .library-actions-group {
            width: 100%;
          }

          .library-search-wrap,
          .library-search-input {
            width: 100% !important;
          }

          .library-history-item {
            flex-direction: column;
            align-items: stretch;
          }

          .history-actions-row {
            justify-content: space-between;
          }

          .history-continue-btn {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
