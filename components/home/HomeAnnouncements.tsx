'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Zap, Flame, Sparkles, ArrowRight, Heart } from 'lucide-react';

interface AnnouncementItem {
  id: string | number;
  title: string;
  description?: string;
  body?: string;
  time?: string;
  icon?: string;
  tone?: string;
}

interface HomeAnnouncementsProps {
  announcements?: AnnouncementItem[];
}

export default function HomeAnnouncements({ announcements = [] }: HomeAnnouncementsProps) {
  // If no dynamic announcements from API, display the default VoraToon feature cards (No Ads, Fast Engine, Daily Updates)
  const hasDynamic = announcements && announcements.length > 0;

  const defaultCards = [
    {
      id: 'no-ads',
      title: '100% Bebas Iklan Pop-up',
      desc: 'Baca komik & novel favorit tanpa gangguan pop-up atau link redirect yang meresahkan.',
      icon: <ShieldCheck size={20} className="text-emerald-400" />,
      tone: 'emerald',
      tag: 'Nyaman & Bersih',
      href: '/browse',
    },
    {
      id: 'fast-engine',
      title: 'Server Cepat & Gambar HD',
      desc: 'Pengalaman membaca gambar resolusi tinggi dengan loading instan di semua perangkat.',
      icon: <Zap size={20} className="text-amber-400" />,
      tone: 'amber',
      tag: 'V2 Fast Engine',
      href: '/browse',
    },
    {
      id: 'daily-updates',
      title: 'Update Rilis Setiap Hari',
      desc: 'Koleksi ribuan judul manhwa, manga, manhua, dan novel dengan chapter baru harian.',
      icon: <Flame size={20} className="text-orange-400" />,
      tone: 'orange',
      tag: 'Koleksi Lengkap',
      href: '/updates',
    },
  ];

  return (
    <section className="home-announcements-section" aria-label="Informasi & Pengumuman">
      <div className="section-header">
        <h2 className="section-title">
          <Sparkles size={18} className="title-icon text-orange" />
          <span>Informasi Platform</span>
        </h2>
        <span className="platform-tag">
          <Heart size={12} className="heart-icon inline" fill="#ef4444" color="#ef4444" />
          Dukungan Pembaca
        </span>
      </div>

      <div className="announcement-cards-grid">
        {hasDynamic
          ? announcements.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href={`/announcements/${encodeURIComponent(String(item.id))}`}
                className="announcement-glass-card"
              >
                <div className="card-icon-wrap icon-orange">
                  <Sparkles size={20} />
                </div>
                <div className="card-text">
                  <h3 className="card-title">{item.title}</h3>
                  <p className="card-desc">{item.description || item.body || item.time || ''}</p>
                </div>
                <ArrowRight size={16} className="card-arrow" />
              </Link>
            ))
          : defaultCards.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="announcement-glass-card"
              >
                <div className={`card-icon-wrap icon-${item.tone}`}>
                  {item.icon}
                </div>
                <div className="card-text">
                  <div className="card-tag">{item.tag}</div>
                  <h3 className="card-title">{item.title}</h3>
                  <p className="card-desc">{item.desc}</p>
                </div>
                <ArrowRight size={16} className="card-arrow" />
              </Link>
            ))}
      </div>

      <style jsx>{`
        .home-announcements-section {
          margin: 32px 0;
          width: 100%;
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .section-title {
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--app-text, #f8fafc);
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          letter-spacing: -0.3px;
        }

        .platform-tag {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--app-text-muted, #94a3b8);
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .announcement-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        @media (max-width: 992px) {
          .announcement-cards-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }

        .announcement-glass-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 16px 18px;
          border-radius: 12px;
          background: var(--app-surface, #111827);
          border: 1px solid var(--app-border, #1f2937);
          text-decoration: none;
          transition: all 0.25s ease;
          position: relative;
          overflow: hidden;
        }

        html[data-theme='light'] .announcement-glass-card {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
        }

        .announcement-glass-card:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 127, 0, 0.45);
          box-shadow: 0 10px 24px -6px rgba(0, 0, 0, 0.4);
        }

        html[data-theme='light'] .announcement-glass-card:hover {
          box-shadow: 0 8px 20px rgba(255, 127, 0, 0.12);
        }

        .card-icon-wrap {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .icon-emerald {
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.25);
        }

        .icon-amber {
          background: rgba(245, 158, 11, 0.12);
          border: 1px solid rgba(245, 158, 11, 0.25);
        }

        .icon-orange {
          background: rgba(255, 127, 0, 0.12);
          border: 1px solid rgba(255, 127, 0, 0.25);
        }

        .card-text {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .card-tag {
          font-size: 0.68rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #ff7f00;
        }

        .card-title {
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--app-text, #f8fafc);
          margin: 0;
          line-height: 1.3;
        }

        html[data-theme='light'] .card-title {
          color: #0f172a;
        }

        .card-desc {
          font-size: 0.74rem;
          color: var(--app-text-muted, #94a3b8);
          margin: 0;
          line-height: 1.45;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        html[data-theme='light'] .card-desc {
          color: #64748b;
        }

        .card-arrow {
          color: var(--app-text-muted, #64748b);
          flex-shrink: 0;
          transition: transform 0.2s ease, color 0.2s ease;
        }

        .announcement-glass-card:hover .card-arrow {
          color: #ff7f00;
          transform: translateX(3px);
        }

        :global(.text-emerald-400) {
          color: #34d399 !important;
        }

        :global(.text-amber-400) {
          color: #fbbf24 !important;
        }

        :global(.text-orange-400) {
          color: #ff7f00 !important;
        }

        :global(.text-orange) {
          color: #ff7f00 !important;
        }
      `}</style>
    </section>
  );
}
