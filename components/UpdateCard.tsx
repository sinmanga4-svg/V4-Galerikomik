'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Series } from '@/lib/types';
import { formatTimeAgo } from '@/lib/utils';

interface UpdateCardProps {
  series: Series;
  priority?: boolean;
}

export default function UpdateCard({ series, priority = false }: UpdateCardProps) {
  const [imgError, setImgError] = useState(false);
  const data = series.data || {};
  const slug = data.slug || String(series.id);
  const title = data.title || 'Untitled';
  const format = (data.format || 'manga').toLowerCase();
  const isCompleted = data.status === 'completed';

  // Country flag mapping to public/flag/*.png
  const getFlag = () => {
    switch (format) {
      case 'manhwa':
        return { src: '/flag/south-korea.png', alt: 'Manhwa (Korea)' };
      case 'manhua':
        return { src: '/flag/china.png', alt: 'Manhua (China)' };
      default:
        return { src: '/flag/japan.png', alt: 'Manga (Jepang)' };
    }
  };

  const flag = getFlag();

  const coverUrl = imgError || !data.coverImage
    ? 'https://placehold.co/300x420/111827/ff7f00?text=No+Cover'
    : data.coverImage;

  // Chapters list (up to 2 latest chapters)
  const chapters = (series.chapters || []).slice(0, 2);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        gap: '8px',
      }}
      className="update-card-container"
    >
      {/* 1. Cover Poster Card */}
      <Link
        href={`/series/${encodeURIComponent(slug)}`}
        style={{
          display: 'block',
          position: 'relative',
          width: '100%',
          paddingTop: '138%', // 3:4.14 aspect ratio
          borderRadius: '10px',
          overflow: 'hidden',
          backgroundColor: '#111827',
          border: '1px solid var(--app-border)',
          transition: 'all 0.28s ease',
        }}
        className="update-cover-wrap"
      >
        <img
          src={coverUrl}
          alt={title}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.35s ease',
          }}
          className="update-cover-img"
        />

        {/* Gradient shadow overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(10, 14, 23, 0.8) 0%, transparent 40%)',
            pointerEvents: 'none',
          }}
        />

        {/* Top-Left Badge: NEW or END */}
        {(isCompleted || data.isNew || data.type === 'new') && (
          <div style={{ position: 'absolute', top: '6px', left: '6px', zIndex: 2 }}>
            {isCompleted ? (
              <span
                style={{
                  display: 'inline-block',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: '#10b981',
                  color: '#fff',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
                }}
              >
                END
              </span>
            ) : (
              <span
                style={{
                  display: 'inline-block',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: '#ef4444',
                  color: '#fff',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
                }}
              >
                NEW
              </span>
            )}
          </div>
        )}

        {/* Bottom-Left: Country Flag Image (/flag/japan.png, /flag/south-korea.png, /flag/china.png) */}
        <div
          style={{
            position: 'absolute',
            bottom: '6px',
            left: '6px',
            zIndex: 2,
            width: '22px',
            height: '15px',
            borderRadius: '3px',
            overflow: 'hidden',
            boxShadow: '0 2px 6px rgba(0,0,0,0.85)',
            border: '1px solid rgba(255, 255, 255, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#000',
          }}
          title={flag.alt}
          className="update-flag-badge"
        >
          <img
            src={flag.src}
            alt={flag.alt}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      </Link>

      {/* 2. Series Title */}
      <Link
        href={`/series/${encodeURIComponent(slug)}`}
        style={{
          color: 'var(--app-text)',
          fontSize: '0.84rem',
          fontWeight: 700,
          lineHeight: 1.3,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          textDecoration: 'none',
          textAlign: 'center',
          padding: '0 2px',
          minHeight: '2.2em',
        }}
        title={title}
        className="update-card-title"
      >
        {title}
      </Link>

      {/* 3. Chapters List Beneath Cover */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        {chapters.length > 0 ? (
          chapters.map((ch, idx) => {
            const chIndex = String(ch.chapterIndex);
            const timeAgo = formatTimeAgo(ch.createdAt);
            const isRecent = (() => {
              if (!ch.createdAt) return false;
              const diffMs = Date.now() - new Date(ch.createdAt).getTime();
              return diffMs < 48 * 3600 * 1000;
            })();

            return (
              <Link
                key={ch.id || idx}
                href={`/series/${encodeURIComponent(slug)}/chapter/${encodeURIComponent(chIndex)}`}
                suppressHydrationWarning
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '5px 8px',
                  borderRadius: '6px',
                  background: 'var(--app-surface-subtle)',
                  border: '1px solid var(--app-border)',
                  textDecoration: 'none',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  transition: 'all 0.18s ease',
                }}
                className="update-ch-pill"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span className="update-ch-number" style={{ color: 'var(--app-text)' }}>
                    Chapter {chIndex}
                  </span>
                  {isRecent && (
                    <span
                      style={{
                        background: '#10b981',
                        color: '#fff',
                        fontSize: '0.58rem',
                        fontWeight: 800,
                        padding: '1px 3px',
                        borderRadius: '3px',
                        lineHeight: 1,
                      }}
                    >
                      UP
                    </span>
                  )}
                </div>
                <span
                  className="update-ch-time"
                  suppressHydrationWarning
                  style={{ fontSize: '0.68rem', color: 'var(--app-text-muted)', whiteSpace: 'nowrap' }}
                >
                  {timeAgo}
                </span>
              </Link>
            );
          })
        ) : (
          <div
            style={{
              padding: '6px 8px',
              borderRadius: '6px',
              background: 'var(--app-surface-subtle)',
              border: '1px solid var(--app-border)',
              textAlign: 'center',
              fontSize: '0.72rem',
              color: 'var(--app-text-muted)',
            }}
          >
            {data.totalChapters ? `Total ${data.totalChapters} Ch.` : 'Baca Komik'}
          </div>
        )}
      </div>

      <style jsx global>{`
        .update-cover-wrap:hover {
          border-color: rgba(255, 127, 0, 0.5) !important;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(255, 127, 0, 0.2);
        }
        .update-cover-wrap:hover .update-cover-img {
          transform: scale(1.05);
        }
        .update-card-title:hover {
          color: var(--app-accent-light) !important;
        }
        .update-ch-pill:hover {
          background: rgba(255, 127, 0, 0.15) !important;
          border-color: rgba(255, 127, 0, 0.4) !important;
          color: var(--app-accent-light) !important;
        }
        [data-theme="light"] .update-ch-pill {
          background: #f1f5f9 !important;
          border-color: #dbe3ee !important;
        }
        [data-theme="light"] .update-ch-pill:hover {
          background: rgba(255, 127, 0, 0.12) !important;
          border-color: #ff7f00 !important;
        }
        [data-theme="light"] .update-ch-number {
          color: #0f172a !important;
        }
        [data-theme="light"] .update-ch-time {
          color: #64748b !important;
        }
      `}</style>
    </div>
  );
}
