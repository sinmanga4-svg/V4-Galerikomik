'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Series } from '@/lib/types';
import { formatNumber } from '@/lib/utils';

interface HomeHeroSliderProps {
  series: Series[];
}

export default function HomeHeroSlider({ series }: HomeHeroSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  // Maximum 6 hero items so dots are limited to 5-6 as requested
  const heroItems = (series || []).slice(0, 6);
  const total = heroItems.length;

  const scrollToCard = useCallback((index: number, smooth = true) => {
    const slider = sliderRef.current;
    if (!slider) return;
    const cards = Array.from(slider.querySelectorAll<HTMLElement>('.hero-card'));
    const card = cards[index];
    if (!card) return;

    const targetLeft = card.offsetLeft - (slider.clientWidth - card.offsetWidth) / 2;
    slider.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: smooth ? 'smooth' : 'auto',
    });
    setActiveIndex(index);
  }, []);

  const handlePrev = () => {
    const nextIdx = (activeIndex - 1 + total) % total;
    scrollToCard(nextIdx);
  };

  const handleNext = useCallback(() => {
    const nextIdx = (activeIndex + 1) % total;
    scrollToCard(nextIdx);
  }, [activeIndex, total, scrollToCard]);

  // Auto-slide every 5 seconds if not paused
  useEffect(() => {
    if (total < 2 || isPaused) return;
    const timer = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(timer);
  }, [total, isPaused, handleNext]);

  // Initial center on mount
  useEffect(() => {
    if (total > 0) {
      scrollToCard(0, false);
    }
  }, [total, scrollToCard]);

  // Sync activeIndex on scroll
  const handleScroll = () => {
    const slider = sliderRef.current;
    if (!slider) return;
    const cards = Array.from(slider.querySelectorAll<HTMLElement>('.hero-card'));
    if (cards.length === 0) return;

    const center = slider.scrollLeft + slider.clientWidth / 2;
    let closestIndex = 0;
    let minDiff = Infinity;

    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const diff = Math.abs(cardCenter - center);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });

    if (closestIndex !== activeIndex) {
      setActiveIndex(closestIndex);
    }
  };

  // Mouse Drag to Scroll
  const handleMouseDown = (e: React.MouseEvent) => {
    const slider = sliderRef.current;
    if (!slider) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - slider.offsetLeft;
    scrollLeftRef.current = slider.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    e.preventDefault();
    const slider = sliderRef.current;
    if (!slider) return;
    const x = e.pageX - slider.offsetLeft;
    const walk = (x - startXRef.current) * 1.5;
    slider.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  if (!heroItems || heroItems.length === 0) return null;

  return (
    <section
      className="hero-wrapper"
      aria-label="Banner series"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        handleMouseUp();
      }}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Nav Button Prev */}
      <button
        aria-label="Slide sebelumnya"
        className="hero-nav-btn prev-btn"
        onClick={handlePrev}
        type="button"
      >
        <i className="fa-solid fa-chevron-left" />
      </button>

      {/* Nav Button Next */}
      <button
        aria-label="Slide berikutnya"
        className="hero-nav-btn next-btn"
        onClick={handleNext}
        type="button"
      >
        <i className="fa-solid fa-chevron-right" />
      </button>

      {/* Slider Track */}
      <div
        ref={sliderRef}
        className="hero-slider drag-scroll hide-scrollbar"
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {heroItems.map((item, idx) => {
          const data = item.data || {};
          const meta = (item as any).dataMetadata || item.metadata || {};
          const slug = data.slug || String(item.id);
          const bgImg = data.backgroundImage || data.coverImage;
          const coverImg = data.coverImage || bgImg;
          const rating = data.rating ? Number(data.rating).toFixed(1) : '8.5';
          const bookmarks = formatNumber(data.bookmarkCount || meta.bookmarkCount || 1250);
          const views = formatNumber(data.totalViews || meta.analyticsViews || meta.views?.analytics || 28400);
          const rank = meta.ranking || 1;
          const genres = (data.genres || [])
            .map((g: any) => (typeof g === 'string' ? g : g?.data?.name || g?.name))
            .filter(Boolean)
            .slice(0, 3);

          const isActive = idx === activeIndex;

          return (
            <Link
              key={item.id || idx}
              href={`/series/${encodeURIComponent(slug)}`}
              className={`hero-card ${isActive ? 'active' : ''}`}
            >
              {/* Background cover */}
              {bgImg && (
                <img
                  src={bgImg}
                  alt={data.title || 'Comic'}
                  className="hero-bg-img"
                  loading={idx < 2 ? 'eager' : 'lazy'}
                />
              )}

              {/* Gradient overlays */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(to right, rgba(10, 14, 23, 0.95) 0%, rgba(10, 14, 23, 0.75) 45%, rgba(10, 14, 23, 0.3) 100%)',
                  zIndex: 2,
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(10, 14, 23, 0.9) 0%, transparent 60%)',
                  zIndex: 2,
                  pointerEvents: 'none',
                }}
              />

              {/* Foreground content */}
              <div className="hero-content">
                <div className="hero-top-block">
                  {/* Vertical stats column */}
                  <div className="hero-stats-vertical">
                    <div className="hero-stat-pill star">
                      <i className="fa-solid fa-star" />
                      <span>{rating}</span>
                    </div>
                    <div className="hero-stat-pill bookmark">
                      <i className="fa-solid fa-bookmark" />
                      <span>{bookmarks}</span>
                    </div>
                    <div className="hero-stat-pill views">
                      <i className="fa-solid fa-eye" />
                      <span>{views}</span>
                    </div>
                    <div className="hero-stat-pill rank">
                      <i className="fa-solid fa-chart-simple" />
                      <span>#{rank}</span>
                    </div>
                  </div>

                  {/* Comic cover poster */}
                  <img
                    src={coverImg}
                    alt={data.title || 'Poster'}
                    className="hero-cover-img"
                    loading={idx < 2 ? 'eager' : 'lazy'}
                  />
                </div>

                {/* Bottom title and genre pills */}
                <div className="hero-bottom-block">
                  <h2
                    style={{
                      fontSize: 'clamp(1rem, 3.5cqi, 1.4rem)',
                      fontWeight: 800,
                      color: '#fff',
                      margin: 0,
                      lineHeight: 1.25,
                      textShadow: '0 2px 8px rgba(0,0,0,0.85)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {data.title || 'Untitled'}
                  </h2>

                  {genres.length > 0 && (
                    <div className="hero-genres">
                      {genres.map((g: string, gIdx: number) => (
                        <span key={gIdx} className="hero-genre-pill">
                          {g}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Hero indicator dots (5-6 items) */}
      <div className="hero-dots">
        {heroItems.map((_, idx) => (
          <button
            key={idx}
            type="button"
            className={`hero-dot ${idx === activeIndex ? 'active' : ''}`}
            onClick={() => scrollToCard(idx)}
            aria-label={`Ke slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
