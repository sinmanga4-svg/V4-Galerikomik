'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowUpDown, Search, BookOpen, Check } from 'lucide-react';
import { Chapter } from '@/lib/types';

interface ChapterListSectionProps {
  seriesSlug: string;
  chapters: Chapter[];
}

export default function ChapterListSection({ seriesSlug, chapters }: ChapterListSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAscending, setIsAscending] = useState(false);
  const [readChapters, setReadChapters] = useState<string[]>([]);

  useEffect(() => {
    try {
      const historyStr = localStorage.getItem('galeri_history');
      if (historyStr) {
        const history = JSON.parse(historyStr);
        const readForThisSeries = history
          .filter((h: any) => h.seriesSlug === seriesSlug)
          .map((h: any) => String(h.chapterIndex));
        setReadChapters(readForThisSeries);
      }
    } catch (e) {
      console.error(e);
    }
  }, [seriesSlug]);

  // Filter chapters
  const filtered = chapters.filter((ch) => {
    const idx = String(ch.chapterIndex || ch.data?.slug || '');
    const title = ch.data?.title || '';
    const q = searchQuery.toLowerCase();
    return idx.toLowerCase().includes(q) || title.toLowerCase().includes(q);
  });

  // Sort chapters
  const sorted = [...filtered].sort((a, b) => {
    const numA = parseFloat(String(a.chapterIndex)) || 0;
    const numB = parseFloat(String(b.chapterIndex)) || 0;
    return isAscending ? numA - numB : numB - numA;
  });

  return (
    <div
      style={{
        background: 'var(--app-surface)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--app-border)',
        padding: '24px',
        marginTop: '32px',
      }}
    >
      {/* Header with Search and Sort */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
          borderBottom: '1px solid var(--app-border)',
          paddingBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BookOpen size={20} color="var(--app-accent)" />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Daftar Chapter</h2>
          <span
            style={{
              fontSize: '0.78rem',
              color: 'var(--app-accent-light)',
              background: 'rgba(255, 127, 0, 0.15)',
              padding: '2px 8px',
              borderRadius: '6px',
              fontWeight: 700,
            }}
          >
            {chapters.length} Chapter
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Chapter Search */}
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              color="var(--app-text-muted)"
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              placeholder="Cari chapter..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: '#090d16',
                border: '1px solid #1f2937',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 12px 6px 32px',
                fontSize: '0.82rem',
                color: '#fff',
                width: '140px',
                outline: 'none',
              }}
            />
          </div>

          {/* Sort Order Toggle */}
          <button
            onClick={() => setIsAscending(!isAscending)}
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.82rem' }}
            title="Urutkan Chapter"
          >
            <ArrowUpDown size={14} />
            {isAscending ? 'Lama → Baru' : 'Baru → Lama'}
          </button>
        </div>
      </div>

      {/* Chapters Grid / List */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '10px',
          maxHeight: '520px',
          overflowY: 'auto',
          paddingRight: '4px',
        }}
      >
        {sorted.map((ch) => {
          const idxStr = String(ch.chapterIndex);
          const isRead = readChapters.includes(idxStr);
          const chTitle = ch.data?.title;

          return (
            <Link
              key={ch.id || idxStr}
              href={`/series/${encodeURIComponent(seriesSlug)}/chapter/${encodeURIComponent(idxStr)}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: isRead ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.04)',
                border: isRead ? '1px solid #1a2230' : '1px solid #1f2937',
                textDecoration: 'none',
                transition: 'all 0.18s ease',
              }}
              className="chapter-item"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                <span
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: isRead ? 'var(--app-text-muted)' : '#ffffff',
                  }}
                  className="chapter-label"
                >
                  Chapter {idxStr}
                </span>
                {chTitle && (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--app-text-muted)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {chTitle}
                  </span>
                )}
              </div>

              {isRead && (
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                    fontSize: '0.68rem',
                    color: '#10b981',
                    background: 'rgba(16, 185, 129, 0.1)',
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}
                >
                  <Check size={11} /> Dibaca
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <style jsx>{`
        .chapter-item:hover {
          background: rgba(255, 127, 0, 0.15) !important;
          border-color: rgba(255, 127, 0, 0.4) !important;
          transform: translateY(-2px);
        }
        .chapter-item:hover .chapter-label {
          color: var(--app-accent-light) !important;
        }
      `}</style>
    </div>
  );
}
