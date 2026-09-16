'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, X, Loader2, BookOpen, Star } from 'lucide-react';
import { Series } from '@/lib/types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Series[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setQuery('');
      setResults([]);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const handler = setTimeout(async () => {
      try {
        const res = await fetch(`/api/voratoon/series?title=${encodeURIComponent(query.trim())}&take=12`);
        const data = await res.json();
        setResults(data.data || []);
      } catch (err) {
        console.error('Error in search:', err);
      } finally {
        setIsLoading(false);
      }
    }, 350);

    return () => clearTimeout(handler);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 8, 14, 0.85)',
        backdropFilter: 'blur(12px)',
        zIndex: 200,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: 'clamp(20px, 8vh, 80px) 16px 20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '680px',
          backgroundColor: 'var(--app-surface)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid #1f2937',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(255, 127, 0, 0.15)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '80vh',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: '1px solid #1f2937',
            backgroundColor: '#0e1524',
          }}
        >
          <Search size={22} color="var(--app-accent)" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik judul manga, manhwa, atau keyword..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              fontSize: '1.05rem',
              color: '#ffffff',
              outline: 'none',
            }}
          />
          {isLoading ? (
            <Loader2 size={20} color="var(--app-accent)" className="spin-animate" />
          ) : query ? (
            <button onClick={() => setQuery('')} style={{ color: 'var(--app-text-muted)' }}>
              <X size={18} />
            </button>
          ) : (
            <kbd
              style={{
                fontSize: '0.72rem',
                background: 'rgba(255,255,255,0.08)',
                padding: '3px 8px',
                borderRadius: '6px',
                color: 'var(--app-text-muted)',
              }}
            >
              ESC
            </kbd>
          )}
        </div>

        {/* Search Results List */}
        <div
          style={{
            overflowY: 'auto',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          {results.length > 0 ? (
            results.map((item) => {
              const data = item.data || {};
              const slug = data.slug || String(item.id);
              const rating = data.rating ? Number(data.rating).toFixed(1) : null;
              return (
                <Link
                  key={item.id}
                  href={`/series/${encodeURIComponent(slug)}`}
                  onClick={onClose}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'transparent',
                    textDecoration: 'none',
                    transition: 'all 0.18s ease',
                  }}
                  className="search-item"
                >
                  <div
                    style={{
                      width: '46px',
                      height: '62px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      flexShrink: 0,
                      backgroundColor: '#1e293b',
                    }}
                  >
                    <img
                      src={data.coverImage}
                      alt={data.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="badge-format" style={{ fontSize: '0.62rem', padding: '1px 5px' }}>
                        {data.format || 'manga'}
                      </span>
                      {rating && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '0.7rem', color: '#fbbf24', fontWeight: 700 }}>
                          <Star size={10} fill="#fbbf24" strokeWidth={0} /> {rating}
                        </span>
                      )}
                      <span style={{ fontSize: '0.7rem', color: 'var(--app-text-muted)' }}>
                        {data.status === 'completed' ? 'Tamat' : 'Ongoing'}
                      </span>
                    </div>
                    <h4
                      style={{
                        fontSize: '0.92rem',
                        fontWeight: 700,
                        color: '#ffffff',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {data.title}
                    </h4>
                    {data.nativeTitle && (
                      <p
                        style={{
                          fontSize: '0.74rem',
                          color: 'var(--app-text-muted)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {data.nativeTitle}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })
          ) : query && !isLoading ? (
            <div style={{ padding: '36px 16px', textAlign: 'center', color: 'var(--app-text-muted)' }}>
              Tidak ditemukan komik dengan judul &quot;{query}&quot;
            </div>
          ) : (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--app-text-muted)', fontSize: '0.88rem' }}>
              Cari ribuan judul Manga, Manhwa, dan Manhua berbahasa Indonesia.
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .search-item:hover {
          background: rgba(255, 127, 0, 0.12) !important;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        :global(.spin-animate) {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
