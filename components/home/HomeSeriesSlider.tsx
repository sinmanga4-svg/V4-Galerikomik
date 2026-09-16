'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { Series } from '@/lib/types';

interface HomeSeriesSliderProps {
  title: string;
  headerIcon: string;
  viewAllHref: string;
  seriesList: Series[];
  badgeType: 'new' | 'completed';
}

export default function HomeSeriesSlider({
  title,
  headerIcon,
  viewAllHref,
  seriesList,
  badgeType,
}: HomeSeriesSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  if (!seriesList || seriesList.length === 0) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    const el = sliderRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.pageX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    el.classList.add('is-dragging');
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current.active) return;
    const el = sliderRef.current;
    if (!el) return;
    const dx = e.pageX - dragRef.current.startX;
    if (Math.abs(dx) > 4) {
      dragRef.current.moved = true;
    }
    e.preventDefault();
    el.scrollLeft = dragRef.current.scrollLeft - dx * 1.3;
  };

  const handleMouseUp = () => {
    dragRef.current.active = false;
    const el = sliderRef.current;
    if (el) el.classList.remove('is-dragging');
  };

  const getFlagUrl = (format?: string) => {
    const fmt = (format || 'manga').toLowerCase();
    if (fmt === 'manhwa') return 'https://flagcdn.com/w20/kr.png';
    if (fmt === 'manhua') return 'https://flagcdn.com/w20/cn.png';
    return 'https://flagcdn.com/w20/jp.png';
  };

  return (
    <section className="section" aria-label={title}>
      <div className="section-header">
        <h2 className="section-title">
          <i className={headerIcon} /> {title}
        </h2>
        <Link href={viewAllHref} className="view-all">
          Lihat Semua <i className="fa-solid fa-arrow-right" />
        </Link>
      </div>

      <div
        ref={sliderRef}
        className="new-series-list"
        aria-label={`Daftar ${title}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {seriesList.map((item, idx) => {
          const data = item.data || {};
          const slug = data.slug || String(item.id);
          const cover = data.coverImage || data.backgroundImage || '';
          const flagUrl = getFlagUrl(data.format);

          return (
            <Link
              key={item.id || idx}
              href={`/series/${encodeURIComponent(slug)}`}
              className="new-series-card"
              onClick={(e) => {
                if (dragRef.current.moved) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <div className="new-series-cover">
                {badgeType === 'new' ? (
                  <div className="badge-new">New</div>
                ) : (
                  <div className="badge-completed">Completed</div>
                )}
                <img
                  src={cover}
                  alt={data.title || title}
                  className="cover-img"
                  loading="lazy"
                />
                <img src={flagUrl} alt="" className="flag-icon" />
              </div>

              <div className="comic-title">{data.title || 'Untitled'}</div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
