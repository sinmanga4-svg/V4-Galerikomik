'use client';

import React from 'react';
import Link from 'next/link';
import { Star, Sparkles } from 'lucide-react';
import { Series } from '@/lib/types';

interface NewSeriesSliderProps {
  seriesList: Series[];
}

export default function NewSeriesSlider({ seriesList }: NewSeriesSliderProps) {
  if (!seriesList || seriesList.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        gap: '14px',
        overflowX: 'auto',
        paddingBottom: '16px',
        paddingTop: '4px',
      }}
      className="hide-scrollbar"
    >
      {seriesList.map((series) => {
        const data = series.data || {};
        const slug = data.slug || String(series.id);
        const rating = data.rating ? Number(data.rating).toFixed(1) : null;

        return (
          <Link
            key={series.id}
            href={`/series/${encodeURIComponent(slug)}`}
            style={{
              flex: '0 0 145px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              textDecoration: 'none',
            }}
            className="new-series-item"
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                paddingTop: '140%',
                borderRadius: '10px',
                overflow: 'hidden',
                backgroundColor: '#111827',
                border: '1px solid #1f2937',
                transition: 'all 0.25s ease',
              }}
              className="new-series-cover"
            >
              <img
                src={data.coverImage}
                alt={data.title}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 0.35s ease',
                }}
                className="new-series-img"
              />

              <div
                style={{
                  position: 'absolute',
                  top: '6px',
                  left: '6px',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: 'rgba(255, 127, 0, 0.9)',
                  color: '#fff',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                }}
              >
                <Sparkles size={9} /> BARU
              </div>

              {rating && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '6px',
                    right: '6px',
                    padding: '2px 5px',
                    borderRadius: '4px',
                    background: 'rgba(10, 14, 23, 0.85)',
                    color: '#fbbf24',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                  }}
                >
                  <Star size={9} fill="#fbbf24" strokeWidth={0} /> {rating}
                </div>
              )}
            </div>

            <h4
              style={{
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#fff',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                lineHeight: 1.25,
                textAlign: 'center',
              }}
              className="new-series-title"
              title={data.title}
            >
              {data.title}
            </h4>
          </Link>
        );
      })}

      <style jsx global>{`
        .new-series-item:hover .new-series-cover {
          border-color: rgba(255, 127, 0, 0.5) !important;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(255, 127, 0, 0.25);
        }
        .new-series-item:hover .new-series-img {
          transform: scale(1.06);
        }
        .new-series-item:hover .new-series-title {
          color: var(--app-accent-light) !important;
        }
      `}</style>
    </div>
  );
}
