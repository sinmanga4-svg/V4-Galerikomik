'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface HistoryEntry {
  id: string;
  image: string;
  chapter: string;
  progress: number;
  href: string;
}

export default function HomeReadingHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      // Check multiple possible keys
      const raw =
        localStorage.getItem('voratoon-reading-history') ||
        localStorage.getItem('galeri_reading_history') ||
        localStorage.getItem('galeri_history');

      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const formatted: HistoryEntry[] = parsed.slice(0, 10).map((item: any) => {
            const chIndex = Number(item.chapterIndex || item.chapterNumber || 1);
            const totalCh = Number(item.totalChapters || 0);
            const progress = totalCh > 0 ? Math.min(100, Math.round((chIndex / totalCh) * 100)) : 100;
            const slug = item.seriesSlug || item.slug || String(item.id);

            return {
              id: String(item.id || slug),
              image: item.cover || item.coverImage || item.image || '',
              chapter: `Ch. ${item.chapterIndex || item.chapterLabel || 1}${totalCh > 0 ? ` / ${totalCh}` : ''}`,
              progress,
              href: item.href || `/series/${encodeURIComponent(slug)}/chapter/${encodeURIComponent(String(chIndex))}`,
            };
          });
          setHistory(formatted);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  if (history.length === 0) return null;

  return (
    <section className="section" aria-label="Riwayat Baca">
      <div className="section-header">
        <h2 className="section-title">
          <i className="fa-solid fa-clock" /> History
        </h2>
        <Link href="/library?tab=history" className="view-all">
          Lihat Semua <i className="fa-solid fa-arrow-right" />
        </Link>
      </div>

      <div className="history-list">
        {history.map((item) => (
          <Link key={item.id} href={item.href} className="comic-card-small">
            <div className="history-cover">
              <img src={item.image} alt={item.chapter} loading="lazy" />
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${item.progress}%` }} />
              </div>
            </div>
            <div className="history-chapter">{item.chapter}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
