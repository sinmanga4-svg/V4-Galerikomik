'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, Sparkles, ArrowUpDown, Tag, Search } from 'lucide-react';
import { Genre } from '@/lib/types';

interface FilterBarProps {
  genres: Genre[];
}

export default function FilterBar({ genres }: FilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentFormat = searchParams.get('format') || 'all';
  const currentStatus = searchParams.get('status') || 'all';
  const currentSort = searchParams.get('sort') || 'latest';
  const currentGenre = searchParams.get('genreIds') || 'all';
  const currentTitle = searchParams.get('title') || '';

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all' || !value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.set('page', '1'); // Reset to page 1 on filter change
    router.push(`/browse?${params.toString()}`);
  };

  return (
    <div
      style={{
        background: 'var(--app-surface)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--app-border)',
        padding: '20px',
        marginBottom: '28px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Top Row: Search Input */}
      <div style={{ position: 'relative', width: '100%' }}>
        <Search
          size={18}
          color="var(--app-accent)"
          style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          type="text"
          defaultValue={currentTitle}
          placeholder="Cari komik berdasarkan judul..."
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              updateFilter('title', (e.target as HTMLInputElement).value);
            }
          }}
          style={{
            width: '100%',
            padding: '12px 14px 12px 42px',
            borderRadius: 'var(--radius-md)',
            background: '#090d16',
            border: '1px solid #1f2937',
            color: '#fff',
            fontSize: '0.92rem',
            outline: 'none',
          }}
        />
      </div>

      {/* Second Row: Filters */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        {/* Format Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'Semua Tipe' },
            { id: 'manga', label: '🇯🇵 Manga' },
            { id: 'manhwa', label: '🇰🇷 Manhwa' },
            { id: 'manhua', label: '🇨🇳 Manhua' },
          ].map((fmt) => (
            <button
              key={fmt.id}
              onClick={() => updateFilter('format', fmt.id)}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.82rem',
                fontWeight: currentFormat === fmt.id ? 700 : 500,
                background: currentFormat === fmt.id ? 'rgba(255, 127, 0, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: currentFormat === fmt.id ? '1px solid rgba(255, 127, 0, 0.5)' : '1px solid transparent',
                color: currentFormat === fmt.id ? 'var(--app-accent-light)' : 'var(--app-text-muted)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {fmt.label}
            </button>
          ))}
        </div>

        <div style={{ height: '24px', width: '1px', background: 'var(--app-border)' }} />

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {[
            { id: 'all', label: 'Semua Status' },
            { id: 'ongoing', label: 'Ongoing' },
            { id: 'completed', label: 'Tamat' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => updateFilter('status', st.id)}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.82rem',
                fontWeight: currentStatus === st.id ? 700 : 500,
                background: currentStatus === st.id ? 'rgba(255, 127, 0, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: currentStatus === st.id ? '1px solid rgba(255, 127, 0, 0.5)' : '1px solid transparent',
                color: currentStatus === st.id ? 'var(--app-accent-light)' : 'var(--app-text-muted)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Genre Selector Dropdown */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Tag size={15} color="var(--app-text-muted)" />
            <select
              value={currentGenre}
              onChange={(e) => updateFilter('genreIds', e.target.value)}
              style={{
                padding: '7px 12px',
                borderRadius: 'var(--radius-sm)',
                background: '#090d16',
                border: '1px solid #1f2937',
                color: '#fff',
                fontSize: '0.82rem',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="all">Semua Genre (48)</option>
              {genres.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.data?.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ArrowUpDown size={15} color="var(--app-text-muted)" />
            <select
              value={currentSort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              style={{
                padding: '7px 12px',
                borderRadius: 'var(--radius-sm)',
                background: '#090d16',
                border: '1px solid #1f2937',
                color: '#fff',
                fontSize: '0.82rem',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="latest">Terbaru</option>
              <option value="views">Terpopuler</option>
              <option value="rating">Rating Tertinggi</option>
              <option value="title">Abjad (A-Z)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
