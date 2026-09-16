'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Series } from '@/lib/types';
import { formatTimeAgo } from '@/lib/utils';

interface HomeUpdatesProps {
  seriesList: Series[];
}

export default function HomeUpdates({ seriesList }: HomeUpdatesProps) {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [readChapters, setReadChapters] = useState<Set<string>>(new Set());

  // Restore saved view preference
  useEffect(() => {
    try {
      const saved = localStorage.getItem('voratoon-updates-view-mode');
      if (saved === 'grid' || saved === 'list') {
        setView(saved);
      }
      const readStored = localStorage.getItem('komikcast-read-chapters');
      if (readStored) {
        setReadChapters(new Set(JSON.parse(readStored)));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const changeView = (newView: 'grid' | 'list') => {
    setView(newView);
    try {
      localStorage.setItem('voratoon-updates-view-mode', newView);
    } catch (e) {}
  };

  const getFlagUrl = (format?: string) => {
    const fmt = (format || 'manga').toLowerCase();
    if (fmt === 'manhwa') return 'https://flagcdn.com/w20/kr.png';
    if (fmt === 'manhua') return 'https://flagcdn.com/w20/cn.png';
    return 'https://flagcdn.com/w20/jp.png';
  };

  if (!seriesList || seriesList.length === 0) return null;

  return (
    <section className="section" aria-label="Update Series">
      <div className="section-header">
        <h2 className="section-title" id="updates-section-title">
          <i className="fa-solid fa-bolt-lightning" /> Update
        </h2>

        <div className="update-header-actions">
          <div
            className="update-view-toggles"
            role="group"
            aria-label="Pilihan tampilan update"
          >
            <button
              aria-label="Tampilkan update dalam grid"
              aria-pressed={view === 'grid'}
              className={`update-view-toggle ${view === 'grid' ? 'active' : ''}`}
              onClick={() => changeView('grid')}
              title="Grid View"
              type="button"
            >
              <i className="fa-solid fa-border-all" />
            </button>
            <button
              aria-label="Tampilkan update dalam list"
              aria-pressed={view === 'list'}
              className={`update-view-toggle ${view === 'list' ? 'active' : ''}`}
              onClick={() => changeView('list')}
              title="List View"
              type="button"
            >
              <i className="fa-solid fa-list" />
            </button>
          </div>

          <Link href="/updates" className="view-all">
            Lihat Semua <i className="fa-solid fa-arrow-right" />
          </Link>
        </div>
      </div>

      <div
        className={`updates-layout updates-${view}-view`}
        aria-labelledby="updates-section-title"
      >
        {seriesList.map((item, idx) => {
          const data = item.data || {};
          const slug = data.slug || String(item.id);
          const title = data.title || 'Untitled';
          const cover = data.coverImage || data.backgroundImage || '';
          const isCompleted = data.status === 'completed';
          const flagUrl = getFlagUrl(data.format);
          const chaptersCount = view === 'list' ? 4 : 2;
          const chapters = (item.chapters || []).slice(0, chaptersCount);

          return (
            <div
              key={item.id || idx}
              className={`update-series-card_card__KE0nY ${
                view === 'grid'
                  ? 'update-series-card_grid__vYLjE'
                  : 'update-series-card_list__x4mZy'
              }`}
            >
              {/* Cover Poster */}
              <div className="update-series-card_cover___Z465">
                {(isCompleted || data.isNew || data.type === 'new') && (
                  <div
                    className={`update-series-card_badge__2_8X1 ${
                      isCompleted
                        ? 'update-series-card_badgeEnd__Kn_x9'
                        : 'update-series-card_badgeNew__HmoGs'
                    }`}
                  >
                    {isCompleted ? 'END' : 'NEW'}
                  </div>
                )}

                <Link href={`/series/${encodeURIComponent(slug)}`}>
                  <img
                    src={cover}
                    alt={title}
                    className="update-series-card_mainCover__sVGJu"
                    loading={idx < 6 ? 'eager' : 'lazy'}
                  />
                </Link>

                <img
                  src={flagUrl}
                  alt={data.format || 'manga'}
                  className="update-series-card_flag__tTwXk"
                />
              </div>

              {/* Info & Chapters */}
              <div className="update-series-card_info__uFU8U">
                <Link
                  href={`/series/${encodeURIComponent(slug)}`}
                  className="update-series-card_title__VNuuc"
                >
                  {title}
                </Link>

                <div className="update-series-card_chapters__sTQvF">
                  {chapters.map((ch: any) => {
                    const chData = ch.data || ch;
                    const chIndex = chData.chapterIndex ?? ch.chapterIndex;
                    const createdAt = chData.createdAt || ch.createdAt;
                    const timeAgo = formatTimeAgo(createdAt);
                    const chKey = `${slug}:id:${ch.id || chIndex}`;
                    const isRead = readChapters.has(chKey);

                    // UP badge is only for recently released chapters (e.g. within 48h)
                    const isRecent = (() => {
                      if (!createdAt) return false;
                      const diffMs = Date.now() - new Date(createdAt).getTime();
                      return diffMs < 48 * 3600 * 1000;
                    })();

                    return (
                      <Link
                        key={ch.id || chIndex}
                        href={`/series/${encodeURIComponent(slug)}/chapter/${encodeURIComponent(
                          String(chIndex)
                        )}`}
                        className={`update-series-card_chapter__psIJ7 ${
                          isRead ? 'update-series-card_chapterRead__Nqqax' : ''
                        }`}
                      >
                        <div className="update-series-card_chapterLeft__q00kg">
                          <span>Chapter {chIndex}</span>
                          {isRecent && <span className="update-series-card_up__VZ1OF">UP</span>}
                        </div>
                        <span className="update-series-card_time__3xDqp">{timeAgo}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Load More Button */}
      <div className="load-more-container">
        <Link href="/updates" className="btn-load-more">
          Lihat Semua <i className="fa-solid fa-arrow-right" />
        </Link>
      </div>
    </section>
  );
}
