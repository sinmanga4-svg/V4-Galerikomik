'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Star, ChevronLeft, ChevronRight, BookOpen, Bookmark, Eye, Trophy, Sparkles } from 'lucide-react';
import { Series } from '@/lib/types';
import { formatNumber } from '@/lib/utils';

interface HeroBannerProps {
  banners: Series[];
}

export default function HeroBanner({ banners }: HeroBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!banners || banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners]);

  if (!banners || banners.length === 0) return null;

  const current = banners[currentIndex];
  const data = current?.data || {};
  const meta = current?.metadata || {};
  const dataMeta = (current as any)?.dataMetadata || {};
  const slug = data.slug || String(current?.id);
  const bgImg = data.backgroundImage || data.coverImage;
  const coverImg = data.coverImage || bgImg;
  const rating = data.rating ? Number(data.rating).toFixed(1) : '8.5';
  const bookmarks = formatNumber(data.bookmarkCount || dataMeta.bookmarkCount || meta.bookmarkCount || 1250);
  const views = formatNumber(data.totalViews || dataMeta.analyticsViews || meta.views?.analytics || 28400);
  const rank = dataMeta.ranking || meta.ranking || 32;
  const genres = data.genres || [];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        borderRadius: '20px',
        overflow: 'hidden',
        minHeight: '440px',
        marginBottom: '28px',
        border: '1px solid #1f2937',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.75), 0 0 40px rgba(255, 127, 0, 0.1)',
        backgroundColor: '#0a0e17',
      }}
      className="hero-wrapper"
    >
      {/* Background Poster Image with Blur and Gradients */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: bgImg ? `url(${bgImg})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center 25%',
          filter: 'brightness(0.3) blur(5px)',
          transform: 'scale(1.06)',
          transition: 'background-image 0.6s ease, transform 0.6s ease',
        }}
      />

      {/* Complex Atmospheric Radial & Linear Gradients */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `
            linear-gradient(to right, #0a0e17 0%, rgba(10, 14, 23, 0.9) 55%, rgba(10, 14, 23, 0.4) 100%),
            linear-gradient(to top, #0a0e17 0%, transparent 45%),
            radial-gradient(ellipse at 85% 15%, rgba(255, 127, 0, 0.28) 0%, transparent 60%)
          `,
          pointerEvents: 'none',
        }}
      />

      {/* Content Layout */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: '32px',
          padding: 'clamp(24px, 4vw, 44px)',
          minHeight: '440px',
        }}
      >
        {/* Vertical Stats Column (Voratoon Signature Style) */}
        <div
          style={{
            display: 'none',
            flexDirection: 'column',
            gap: '10px',
            marginRight: '8px',
          }}
          className="hero-stats-col"
        >
          {/* Star Rating */}
          <div className="hero-stat-box" title="Rating">
            <Star size={15} fill="#fbbf24" strokeWidth={0} />
            <span>{rating}</span>
          </div>

          {/* Bookmarks */}
          <div className="hero-stat-box" title="Disimpan pembaca">
            <Bookmark size={15} color="#ec4899" fill="rgba(236,72,153,0.3)" />
            <span>{bookmarks}</span>
          </div>

          {/* Views */}
          <div className="hero-stat-box" title="Total Views">
            <Eye size={15} color="#3b82f6" />
            <span>{views}</span>
          </div>

          {/* Ranking */}
          <div className="hero-stat-box" title="Ranking Popularitas">
            <Trophy size={15} color="#ffaa00" />
            <span>#{rank}</span>
          </div>
        </div>

        {/* Main Text & Actions */}
        <div style={{ flex: 1, maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Badges Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'rgba(255, 127, 0, 0.2)',
                border: '1px solid rgba(255, 127, 0, 0.45)',
                color: 'var(--app-accent-light)',
                fontSize: '0.74rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              <Sparkles size={12} /> Pilihan Editor
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 8px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              <img
                src={
                  (data.format || '').toLowerCase() === 'manhwa'
                    ? '/flag/south-korea.png'
                    : (data.format || '').toLowerCase() === 'manhua'
                    ? '/flag/china.png'
                    : '/flag/japan.png'
                }
                alt={data.format || 'Manga'}
                style={{ width: '15px', height: '10px', objectFit: 'cover', borderRadius: '2px', display: 'block' }}
              />
              {data.format || 'Manga'}
            </span>

            <span
              style={{
                padding: '3px 8px',
                borderRadius: '6px',
                background: data.status === 'completed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                color: data.status === 'completed' ? '#34d399' : '#60a5fa',
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              {data.status === 'completed' ? 'Tamat' : 'Ongoing'}
            </span>
          </div>

          {/* Title */}
          <h1
            style={{
              fontSize: 'clamp(1.5rem, 3.2vw, 2.3rem)',
              fontWeight: 900,
              lineHeight: 1.18,
              letterSpacing: '-0.025em',
              color: '#ffffff',
              textShadow: '0 4px 20px rgba(0,0,0,0.9)',
            }}
          >
            {data.title}
          </h1>

          {/* Genre Pills */}
          {genres.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {genres.slice(0, 4).map((g) => (
                <span
                  key={g.id}
                  style={{
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    padding: '3px 10px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.07)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    color: '#e2e8f0',
                  }}
                >
                  {g.data?.name || 'Genre'}
                </span>
              ))}
            </div>
          )}

          {/* Synopsis */}
          {data.synopsis && (
            <p
              style={{
                fontSize: '0.88rem',
                color: 'var(--app-text-muted)',
                lineHeight: 1.65,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {data.synopsis}
            </p>
          )}

          {/* CTA Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '6px' }}>
            <Link
              href={`/series/${encodeURIComponent(slug)}`}
              className="btn-primary"
              style={{ padding: '12px 24px', fontSize: '0.94rem' }}
            >
              <BookOpen size={18} />
              Baca Sekarang
            </Link>
            <Link
              href={`/series/${encodeURIComponent(slug)}`}
              className="btn-secondary"
              style={{ padding: '12px 20px', fontSize: '0.94rem' }}
            >
              Detail Komik
            </Link>
          </div>
        </div>

        {/* Right Side: Floating Tilted Poster Card */}
        <div style={{ display: 'none', flexShrink: 0 }} className="hero-poster-wrap">
          <div
            style={{
              position: 'relative',
              width: '215px',
              height: '305px',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.85), 0 0 35px var(--app-accent-glow)',
              border: '2px solid rgba(255, 127, 0, 0.45)',
              transform: 'rotate(2.5deg)',
              transition: 'transform 0.4s ease',
            }}
          >
            <img
              src={coverImg}
              alt={data.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Nav Dots & Arrows */}
      <div
        style={{
          position: 'absolute',
          bottom: '18px',
          right: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          zIndex: 4,
        }}
      >
        <div style={{ display: 'flex', gap: '5px' }}>
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              style={{
                width: i === currentIndex ? '22px' : '7px',
                height: '7px',
                borderRadius: '4px',
                background: i === currentIndex ? '#ff7f00' : 'rgba(255, 255, 255, 0.25)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: '6px', marginLeft: '6px' }}>
          <button
            onClick={() => setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length)}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(17, 24, 39, 0.85)',
              border: '1px solid #1f2937',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
            aria-label="Previous"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => setCurrentIndex((prev) => (prev + 1) % banners.length)}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(17, 24, 39, 0.85)',
              border: '1px solid #1f2937',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
            aria-label="Next"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <style jsx global>{`
        .hero-stat-box {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 10px;
          background: rgba(17, 24, 39, 0.85);
          backdrop-filter: blur(8px);
          border: 1px solid #1f2937;
          font-size: 0.78rem;
          font-weight: 700;
          color: #f8fafc;
        }
        @media (min-width: 640px) {
          .hero-stats-col {
            display: flex !important;
          }
        }
        @media (min-width: 920px) {
          .hero-poster-wrap {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}
