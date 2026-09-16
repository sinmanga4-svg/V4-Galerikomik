import React from 'react';
import Link from 'next/link';
import { Crown, Star, Eye, Bookmark, BookOpen, Flame } from 'lucide-react';
import { getRankings } from '@/lib/api';
import { formatNumber } from '@/lib/utils';

interface RankingPageProps {
  searchParams: {
    period?: 'daily' | 'weekly' | 'monthly';
  };
}

export const dynamic = 'force-dynamic';

export default async function RankingPage({ searchParams }: RankingPageProps) {
  const period = searchParams.period || 'monthly';
  const rankings = await getRankings(period, 20);

  const getRankBadge = (index: number) => {
    const rank = index + 1;
    if (rank === 1) {
      return { bg: '#eab308', text: '#000000', label: '1', isTop: true };
    }
    if (rank === 2) {
      return { bg: '#94a3b8', text: '#0f172a', label: '2', isTop: true };
    }
    if (rank === 3) {
      return { bg: '#ea580c', text: '#ffffff', label: '3', isTop: true };
    }
    return { bg: 'var(--app-surface-subtle)', text: 'var(--app-text-muted)', label: String(rank), isTop: false };
  };

  const getViewsByPeriod = (series: any) => {
    const dataMeta = series.dataMetadata || {};
    const meta = series.metadata || {};
    if (period === 'daily') {
      return Number(dataMeta.dailyViews) || 0;
    }
    if (period === 'weekly') {
      return Number(dataMeta.weeklyViews) || 0;
    }
    return Number(dataMeta.monthlyViews) || Number(meta.views?.analytics) || 0;
  };

  const getPeriodLabel = () => {
    if (period === 'daily') return 'hari ini';
    if (period === 'weekly') return 'minggu ini';
    return 'bulan ini';
  };

  return (
    <div className="app-container" style={{ paddingTop: '20px', paddingBottom: '70px' }}>
      {/* Title Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'var(--app-surface-subtle)',
              border: '1px solid var(--app-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#eab308',
              flexShrink: 0,
            }}
          >
            <Crown size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--app-text)', margin: 0 }}>
              Ranking Popularitas Komik
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--app-text-muted)', margin: '4px 0 0 0' }}>
              Daftar komik paling banyak dibaca di platform VoraToon {getPeriodLabel()}.
            </p>
          </div>
        </div>
      </div>

      {/* Period Filter Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '24px',
          overflowX: 'auto',
          paddingBottom: '4px',
        }}
      >
        {[
          { id: 'monthly', label: 'Bulanan' },
          { id: 'weekly', label: 'Mingguan' },
          { id: 'daily', label: 'Harian' },
        ].map((tab) => {
          const isActive = period === tab.id;
          return (
            <Link
              key={tab.id}
              href={`/ranking?period=${tab.id}`}
              style={{
                padding: '8px 22px',
                borderRadius: '8px',
                fontSize: '0.88rem',
                fontWeight: 700,
                background: isActive ? '#ff7f00' : 'var(--app-surface)',
                border: isActive ? '1px solid #ff7f00' : '1px solid var(--app-border)',
                color: isActive ? '#ffffff' : 'var(--app-text-muted)',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Ranking List */}
      {rankings.length === 0 ? (
        <div
          style={{
            padding: '60px 20px',
            textAlign: 'center',
            background: 'var(--app-surface)',
            borderRadius: '12px',
            border: '1px solid var(--app-border)',
          }}
        >
          <Crown size={40} style={{ color: 'var(--app-text-muted)', marginBottom: '12px' }} />
          <p style={{ color: 'var(--app-text-muted)', fontSize: '1rem', fontWeight: 600 }}>Belum ada data ranking untuk periode ini.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {rankings.map((series, idx) => {
            const data = series.data || {};
            const slug = data.slug || String(series.id);
            const rating = data.rating ? Number(data.rating).toFixed(1) : '8.5';
            const periodViews = getViewsByPeriod(series);
            const viewsText = formatNumber(periodViews);
            const rankBadge = getRankBadge(idx);
            const genres = data.genres || [];
            const isCompleted = data.status === 'completed';
            const synopsis = data.synopsis ? data.synopsis.replace(/<[^>]+>/g, '').replace(/\*+/g, '') : '';

            return (
              <div
                key={series.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '14px 18px',
                  borderRadius: '12px',
                  border: rankBadge.isTop
                    ? (idx === 0 ? '1px solid rgba(234, 179, 8, 0.6)' : '1px solid var(--app-border-focus)')
                    : '1px solid var(--app-border)',
                  flexWrap: 'nowrap',
                }}
                className="rank-card"
              >
                {/* Rank Badge */}
                <div
                  className="rank-badge-box"
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    background: rankBadge.bg,
                    color: rankBadge.text,
                    fontWeight: 900,
                    fontSize: '1.05rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    border: !rankBadge.isTop ? '1px solid var(--app-border)' : 'none',
                    boxShadow: idx === 0 ? '0 0 12px rgba(234, 179, 8, 0.3)' : 'none',
                  }}
                >
                  {rankBadge.label}
                </div>

                {/* Cover Poster */}
                <Link
                  href={`/series/${encodeURIComponent(slug)}`}
                  className="rank-cover-poster"
                  style={{
                    width: '68px',
                    height: '92px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    flexShrink: 0,
                    backgroundColor: 'var(--app-surface-subtle)',
                    border: '1px solid var(--app-border)',
                    display: 'block',
                  }}
                >
                  <img
                    src={data.coverImage}
                    alt={data.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    loading="lazy"
                  />
                </Link>

                {/* Comic Details */}
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  {/* Metadata Row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: 'var(--app-surface-subtle)',
                        color: 'var(--app-accent)',
                        border: '1px solid var(--app-border)',
                      }}
                    >
                      {data.format || 'manga'}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.74rem', color: '#fbbf24', fontWeight: 700 }}>
                      <Star size={12} fill="#fbbf24" strokeWidth={0} /> {rating}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.74rem', color: 'var(--app-text-muted)' }}>
                      <Eye size={12} /> {viewsText} views
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', color: 'var(--app-text-muted)' }}>
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: isCompleted ? '#38bdf8' : '#22c55e',
                          display: 'inline-block',
                        }}
                      />
                      {isCompleted ? 'Tamat' : 'Ongoing'}
                    </span>
                  </div>

                  {/* Title */}
                  <Link
                    href={`/series/${encodeURIComponent(slug)}`}
                    style={{
                      fontSize: '1rem',
                      fontWeight: 800,
                      color: 'var(--app-text)',
                      lineHeight: 1.35,
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: 'block',
                    }}
                    className="rank-title"
                  >
                    {data.title}
                  </Link>

                  {/* Synopsis snippet (Desktop/Tablet) */}
                  {synopsis && (
                    <p
                      className="rank-synopsis-text"
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--app-text-muted)',
                        margin: 0,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: 1.4,
                      }}
                    >
                      {synopsis}
                    </p>
                  )}

                  {/* Genres */}
                  {genres.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                      {genres.slice(0, 3).map((g) => (
                        <span
                          key={g.id}
                          style={{
                            fontSize: '0.68rem',
                            color: 'var(--app-text-muted)',
                            background: 'var(--app-surface-subtle)',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            border: '1px solid var(--app-border)',
                          }}
                        >
                          {g.data?.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Button */}
                <Link
                  href={`/series/${encodeURIComponent(slug)}`}
                  className="rank-card-action-btn"
                >
                  <BookOpen size={15} />
                  <span>Baca</span>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


