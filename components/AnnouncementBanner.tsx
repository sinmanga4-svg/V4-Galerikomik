'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Heart, Bookmark, ArrowRight, Share2, Check } from 'lucide-react';

export default function AnnouncementBanner() {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="no-ads-announcement-banner">
      <div className="banner-left">
        <div className="banner-icon-badge">
          <ShieldCheck size={20} className="shield-icon" />
        </div>
        <div className="banner-content">
          <div className="banner-tag-row">
            <span className="badge-no-ads">
              <Sparkles size={12} />
              100% BEBAS IKLAN
            </span>
            <span className="badge-clean">BACA NYAMAN & CEPAT</span>
          </div>
          <p className="banner-message">
            Nikmati membaca komik, manhwa, manga, dan nonton anime <strong>tanpa gangguan iklan pop-up atau redirect spam</strong>. Dukung kami dengan bookmark situs ini <em>(Ctrl + D)</em> dan bagikan ke temanmu!
          </p>
        </div>
      </div>

      <div className="banner-actions">
        <button
          type="button"
          onClick={handleShare}
          className="btn-share"
          title="Salin tautan VoraToon"
        >
          {copied ? (
            <>
              <Check size={14} className="text-green" />
              <span>Tersalin!</span>
            </>
          ) : (
            <>
              <Share2 size={14} />
              <span>Bagikan</span>
            </>
          )}
        </button>

        <Link href="/browse" className="btn-browse">
          <span>Jelajah Komik</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <style jsx>{`
        .no-ads-announcement-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 20px;
          border-radius: 14px;
          background: linear-gradient(135deg, rgba(255, 127, 0, 0.12) 0%, rgba(16, 185, 129, 0.08) 50%, var(--app-surface-subtle, #1e293b) 100%);
          border: 1px solid rgba(255, 127, 0, 0.28);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.35);
          margin-bottom: 28px;
          gap: 16px;
          flex-wrap: wrap;
          transition: all 0.2s ease;
        }

        html[data-theme='light'] .no-ads-announcement-banner {
          background: linear-gradient(135deg, #fff7ed 0%, #f0fdf4 50%, #f8fafc 100%);
          border-color: #fdba74;
          box-shadow: 0 4px 15px rgba(255, 127, 0, 0.08);
        }

        .banner-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1;
          min-width: 280px;
        }

        .banner-icon-badge {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: linear-gradient(135deg, #ff7f00 0%, #ea580c 100%);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 6px 16px rgba(255, 127, 0, 0.35);
        }

        .banner-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .banner-tag-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .badge-no-ads {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          padding: 3px 8px;
          border-radius: 6px;
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #34d399;
        }

        html[data-theme='light'] .badge-no-ads {
          background: #dcfce7;
          border-color: #86efac;
          color: #15803d;
        }

        .badge-clean {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.5px;
          color: #ff9933;
        }

        html[data-theme='light'] .badge-clean {
          color: #c2410c;
        }

        .banner-message {
          font-size: 0.84rem;
          color: var(--app-text-muted, #94a3b8);
          margin: 0;
          line-height: 1.5;
        }

        .banner-message strong {
          color: var(--app-text, #f8fafc);
        }

        .banner-message em {
          color: #ff7f00;
          font-style: normal;
          font-weight: 600;
        }

        html[data-theme='light'] .banner-message {
          color: #475569;
        }

        html[data-theme='light'] .banner-message strong {
          color: #0f172a;
        }

        .banner-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .btn-share {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: var(--app-text, #f8fafc);
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        html[data-theme='light'] .btn-share {
          background: #ffffff;
          border-color: #e2e8f0;
          color: #334155;
        }

        .btn-share:hover {
          background: rgba(255, 127, 0, 0.15);
          border-color: #ff7f00;
          color: #ff7f00;
        }

        .btn-browse {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 8px;
          background: linear-gradient(135deg, #ff7f00 0%, #ea580c 100%);
          color: #ffffff;
          font-size: 0.8rem;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 4px 12px rgba(255, 127, 0, 0.3);
          transition: all 0.2s ease;
        }

        .btn-browse:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(255, 127, 0, 0.45);
        }

        :global(.text-green) {
          color: #10b981 !important;
        }

        @media (max-width: 640px) {
          .no-ads-announcement-banner {
            flex-direction: column;
            align-items: stretch;
            padding: 12px 16px;
          }
          .banner-actions {
            justify-content: flex-end;
          }
        }
      `}</style>
    </div>
  );
}
