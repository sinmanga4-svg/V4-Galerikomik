'use client';

import React from 'react';
import ComicCard from './ComicCard';
import { Series } from '@/lib/types';

interface ComicGridProps {
  seriesList: Series[];
  isLoading?: boolean;
  skeletonCount?: number;
}

export default function ComicGrid({
  seriesList,
  isLoading = false,
  skeletonCount = 12,
}: ComicGridProps) {
  if (isLoading) {
    return (
      <div className="comic-grid">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              background: 'var(--app-surface)',
              border: '1px solid var(--app-border)',
            }}
          >
            <div
              className="skeleton"
              style={{
                width: '100%',
                paddingTop: '138%',
              }}
            />
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="skeleton" style={{ height: '14px', width: '85%' }} />
              <div className="skeleton" style={{ height: '12px', width: '50%' }} />
            </div>
          </div>
        ))}
        <style jsx>{gridStyles}</style>
      </div>
    );
  }

  if (!seriesList || seriesList.length === 0) {
    return (
      <div
        style={{
          padding: '60px 20px',
          textAlign: 'center',
          background: 'var(--app-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--app-border)',
        }}
      >
        <p style={{ fontSize: '1rem', color: 'var(--app-text-muted)', marginBottom: '8px' }}>
          Tidak ada komik ditemukan.
        </p>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Coba ganti filter pencarian atau kategori Anda.
        </p>
      </div>
    );
  }

  return (
    <div className="comic-grid">
      {seriesList.map((series, idx) => (
        <ComicCard key={series.id || idx} series={series} priority={idx < 6} />
      ))}
      <style jsx>{gridStyles}</style>
    </div>
  );
}

const gridStyles = `
  .comic-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  @media (min-width: 640px) {
    .comic-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
  }

  @media (min-width: 768px) {
    .comic-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }
  }
  @media (min-width: 1024px) {
    .comic-grid {
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 18px;
    }
  }
  @media (min-width: 1280px) {
    .comic-grid {
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 20px;
    }
  }
`;
