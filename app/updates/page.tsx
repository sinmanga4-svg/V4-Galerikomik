import React from 'react';
import Link from 'next/link';
import { Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { getUpdatesWithChapters } from '@/lib/api';
import UpdateCard from '@/components/UpdateCard';

interface UpdatesPageProps {
  searchParams: {
    page?: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function UpdatesPage({ searchParams }: UpdatesPageProps) {


  const page = Number(searchParams.page) || 1;
  const updatesRes = await getUpdatesWithChapters(page, 24);
  const updatesList = updatesRes.data || [];
  const meta = updatesRes.meta || { total: 0, page: 1, lastPage: 1 };

  return (
    <div className="app-container">
      {/* Title Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              background: 'rgba(255, 127, 0, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--app-accent)',
            }}
          >
            <Zap size={20} />
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Update Komik Terbaru
          </h1>
        </div>
        <p style={{ fontSize: '0.88rem', color: 'var(--app-text-muted)' }}>
          Daftar rilisan chapter komik terbaru bahasa Indonesia hari ini.
        </p>
      </div>

      {/* Update Cards Grid */}
      <div className="update-grid">
        {updatesList.map((series, idx) => (
          <UpdateCard key={series.id || idx} series={series} priority={idx < 6} />
        ))}
      </div>

      {/* Pagination */}
      {meta.lastPage > 1 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            marginTop: '44px',
            marginBottom: '32px',
          }}
        >
          {page > 1 ? (
            <Link
              href={`/updates?page=${page - 1}`}
              className="btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <ChevronLeft size={16} /> Sebelumnya
            </Link>
          ) : (
            <button
              disabled
              className="btn-secondary"
              style={{ opacity: 0.4, cursor: 'not-allowed', padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <ChevronLeft size={16} /> Sebelumnya
            </button>
          )}

          <div
            style={{
              padding: '8px 16px',
              background: 'var(--app-surface)',
              border: '1px solid var(--app-border)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
              fontWeight: 700,
              color: 'var(--app-text)',
            }}
          >
            Halaman <span style={{ color: 'var(--app-accent)' }}>{page}</span> dari {meta.lastPage}
          </div>

          {page < meta.lastPage ? (
            <Link
              href={`/updates?page=${page + 1}`}
              className="btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Selanjutnya <ChevronRight size={16} />
            </Link>
          ) : (
            <button
              disabled
              className="btn-secondary"
              style={{ opacity: 0.4, cursor: 'not-allowed', padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Selanjutnya <ChevronRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
