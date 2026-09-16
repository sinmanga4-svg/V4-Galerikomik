'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, Flame } from 'lucide-react';
import { Series } from '@/lib/types';

interface ComicCardProps {
  series: Series;
  priority?: boolean;
}

export default function ComicCard({ series, priority = false }: ComicCardProps) {
  const [imgError, setImgError] = useState(false);
  const data = series.data || {};
  const slug = data.slug || String(series.id);
  const title = data.title || 'Untitled';
  const format = (data.format || 'manga').toLowerCase();
  const rating = data.rating ? Number(data.rating).toFixed(1) : null;
  const isCompleted = data.status === 'completed';
  const latestChapter = series.chapters?.[0]?.chapterIndex || data.totalChapters;

  // Country flag mapping to public/flag/*.png
  const getFlag = () => {
    switch (format) {
      case 'manhwa':
        return { src: '/flag/south-korea.png', alt: 'Manhwa (Korea)', label: 'Manhwa' };
      case 'manhua':
        return { src: '/flag/china.png', alt: 'Manhua (China)', label: 'Manhua' };
      default:
        return { src: '/flag/japan.png', alt: 'Manga (Jepang)', label: 'Manga' };
    }
  };

  const flag = getFlag();
  const coverUrl = imgError || !data.coverImage
    ? 'https://placehold.co/300x420/111827/ff7f00?text=No+Cover'
    : data.coverImage;

  return (
    <Link
      href={`/series/${encodeURIComponent(slug)}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        background: 'var(--app-surface)',
        border: '1px solid var(--app-border)',
        transition: 'all 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)',
        textDecoration: 'none',
        height: '100%',
      }}
      className="comic-card"
    >
      {/* Poster Image Container */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          paddingTop: '138%', // 3:4.14 aspect ratio
          overflow: 'hidden',
          backgroundColor: '#111827',
        }}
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
            transition: 'transform 0.38s ease, filter 0.38s ease',
          }}
          className="comic-cover-img"
        />

        {/* Gradient Overlay for badges */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(10, 14, 23, 0.95) 0%, rgba(10, 14, 23, 0.2) 40%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Top Badges */}
        <div
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            right: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 2,
          }}
        >
          {/* Format Flag Badge (Japan / Korea / China) */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 7px',
              borderRadius: '6px',
              background: 'rgba(10, 14, 23, 0.82)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(8px)',
            }}
            title={flag.alt}
          >
            <img
              src={flag.src}
              alt={flag.label}
              style={{ width: '16px', height: '11px', objectFit: 'cover', borderRadius: '2px', display: 'block' }}
            />
            <span
              style={{
                fontSize: '0.66rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                color: '#fff',
                letterSpacing: '0.4px',
              }}
            >
              {flag.label}
            </span>
          </div>

          {/* Rating Badge */}
          {rating && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                padding: '2px 7px',
                borderRadius: '6px',
                background: 'rgba(10, 14, 23, 0.85)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                color: '#fbbf24',
                fontSize: '0.72rem',
                fontWeight: 700,
                backdropFilter: 'blur(8px)',
              }}
            >
              <Star size={11} fill="#fbbf24" strokeWidth={0} />
              {rating}
            </span>
          )}
        </div>

        {/* Bottom Poster Info (Hot & Status) */}
        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            left: '8px',
            right: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 2,
          }}
        >
          {data.isHot ? (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                padding: '2px 6px',
                borderRadius: '6px',
                background: 'rgba(239, 68, 68, 0.25)',
                border: '1px solid rgba(239, 68, 68, 0.5)',
                color: '#f87171',
                fontSize: '0.66rem',
                fontWeight: 800,
              }}
            >
              <Flame size={10} /> HOT
            </span>
          ) : (
            <span />
          )}

          {isCompleted && (
            <span
              style={{
                padding: '2px 6px',
                borderRadius: '6px',
                background: 'rgba(16, 185, 129, 0.25)',
                border: '1px solid rgba(16, 185, 129, 0.5)',
                color: '#34d399',
                fontSize: '0.66rem',
                fontWeight: 800,
                textTransform: 'uppercase',
              }}
            >
              Tamat
            </span>
          )}
        </div>
      </div>

      {/* Text Info */}
      <div
        style={{
          padding: '12px 10px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <h3
          style={{
            fontSize: '0.88rem',
            fontWeight: 700,
            lineHeight: 1.35,
            color: 'var(--app-text)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            transition: 'color 0.2s ease',
          }}
          className="comic-card-title"
          title={title}
        >
          {title}
        </h3>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.74rem',
            color: 'var(--app-text-muted)',
            fontWeight: 600,
            paddingTop: '4px',
            borderTop: '1px solid var(--app-border)',
          }}
        >
          <span style={{ color: 'var(--app-accent-light)' }}>
            {latestChapter ? `Ch. ${latestChapter}` : 'Detail'}
          </span>
          <span>{data.status === 'completed' ? 'Tamat' : 'Ongoing'}</span>
        </div>
      </div>
    </Link>
  );
}
