'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Home,
  ArrowLeft,
  Search,
  Compass,
  Zap,
  Bookmark,
  AlertTriangle,
} from 'lucide-react';

export default function NotFound() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/browse?title=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <main className="voratoon-not-found-wrap">
      <div className="voratoon-not-found-card">
        {/* Glow backdrop effect */}
        <div className="voratoon-not-found-glow" />

        {/* 404 Badge */}
        <div className="voratoon-badge-404">
          <AlertTriangle size={14} />
          <span>Halaman Tidak Ditemukan</span>
        </div>

        {/* 404 Hero Number */}
        <div className="voratoon-hero-num-wrap">
          <h1 className="voratoon-hero-num">
            4<span className="voratoon-hero-num-accent">0</span>4
          </h1>
        </div>

        {/* Title & Description */}
        <h2 className="voratoon-404-title">This page could not be found.</h2>
        <p className="voratoon-404-desc">
          Maaf, halaman atau komik yang Anda tuju tidak ditemukan atau URL yang dimasukkan salah.
        </p>

        {/* Search Input Box */}
        <form onSubmit={handleSearch} className="voratoon-404-search-form">
          <div className="voratoon-404-input-box">
            <Search size={18} className="voratoon-404-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul komik favorit..."
              className="voratoon-404-search-input"
            />
            <button type="submit" className="voratoon-404-search-btn">
              Cari
            </button>
          </div>
        </form>

        {/* Action Buttons */}
        <div className="voratoon-404-actions">
          <Link href="/" className="voratoon-btn-primary">
            <Home size={17} />
            <span>Kembali ke Beranda</span>
          </Link>

          <button
            type="button"
            onClick={() => router.back()}
            className="voratoon-btn-secondary"
          >
            <ArrowLeft size={17} />
            <span>Halaman Sebelumnya</span>
          </button>
        </div>

        {/* Quick Discovery Links */}
        <div className="voratoon-404-quicklinks">
          <span className="voratoon-quicklinks-title">Jelajahi:</span>
          <Link href="/browse" className="voratoon-quicklink-pill">
            <Compass size={14} color="#ff7f00" />
            <span>Browse Komik</span>
          </Link>
          <span className="voratoon-quicklink-dot">•</span>
          <Link href="/updates" className="voratoon-quicklink-pill">
            <Zap size={14} color="#ff7f00" />
            <span>Update Terbaru</span>
          </Link>
          <span className="voratoon-quicklink-dot">•</span>
          <Link href="/library" className="voratoon-quicklink-pill">
            <Bookmark size={14} color="#ff7f00" />
            <span>Perpustakaan</span>
          </Link>
        </div>
      </div>

      <style jsx global>{`
        .voratoon-not-found-wrap {
          min-height: calc(100vh - 70px - 140px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px 80px;
          position: relative;
        }

        .voratoon-not-found-card {
          position: relative;
          max-width: 560px;
          width: 100%;
          text-align: center;
          background: #111827;
          background: var(--app-surface, #111827);
          border: 1px solid #1f2937;
          border: 1px solid var(--app-border, #1f2937);
          border-radius: 24px;
          padding: 48px 32px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
          overflow: hidden;
          z-index: 1;
        }

        .voratoon-not-found-glow {
          position: absolute;
          top: -30%;
          left: 50%;
          transform: translateX(-50%);
          width: 320px;
          height: 320px;
          background: radial-gradient(circle, rgba(255, 127, 0, 0.35) 0%, transparent 70%);
          pointer-events: none;
          z-index: -1;
        }

        .voratoon-badge-404 {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px;
          border-radius: 9999px;
          background: rgba(255, 127, 0, 0.12);
          border: 1px solid rgba(255, 127, 0, 0.3);
          color: #ff7f00;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          margin-bottom: 20px;
        }

        .voratoon-hero-num-wrap {
          margin-bottom: 8px;
        }

        .voratoon-hero-num {
          font-size: clamp(4.5rem, 12vw, 6.5rem);
          font-weight: 900;
          line-height: 1;
          letter-spacing: -0.04em;
          color: #f8fafc;
          color: var(--app-text, #f8fafc);
          user-select: none;
          margin: 0;
        }

        .voratoon-hero-num-accent {
          color: #ff7f00;
          text-shadow: 0 0 35px rgba(255, 127, 0, 0.5);
        }

        .voratoon-404-title {
          font-size: clamp(1.25rem, 3vw, 1.6rem);
          font-weight: 800;
          color: #f8fafc;
          color: var(--app-text, #f8fafc);
          margin: 0 0 10px;
          letter-spacing: -0.02em;
        }

        .voratoon-404-desc {
          font-size: 0.92rem;
          color: #94a3b8;
          color: var(--app-text-muted, #94a3b8);
          line-height: 1.6;
          max-width: 440px;
          margin: 0 auto 28px;
        }

        .voratoon-404-search-form {
          max-width: 440px;
          margin: 0 auto 28px;
        }

        .voratoon-404-input-box {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }

        .voratoon-404-search-icon {
          position: absolute;
          left: 14px;
          color: #94a3b8;
          pointer-events: none;
        }

        .voratoon-404-search-input {
          width: 100%;
          height: 46px;
          padding: 0 90px 0 44px;
          background: #161f30;
          background: var(--app-surface-raised, #161f30);
          border: 1px solid #1f2937;
          border: 1px solid var(--app-border, #1f2937);
          border-radius: 12px;
          color: #f8fafc;
          color: var(--app-text, #f8fafc);
          font-size: 0.88rem;
          font-family: inherit;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .voratoon-404-search-input:focus {
          border-color: #ff7f00;
          box-shadow: 0 0 0 3px rgba(255, 127, 0, 0.25);
        }

        .voratoon-404-search-btn {
          position: absolute;
          right: 6px;
          height: 34px;
          padding: 0 16px;
          background: #ff7f00;
          color: #ffffff;
          border: none;
          border-radius: 8px;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .voratoon-404-search-btn:hover {
          background: #e65c00;
        }

        .voratoon-404-search-btn:active {
          transform: scale(0.96);
        }

        .voratoon-404-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 32px;
        }

        .voratoon-btn-primary {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px !important;
          padding: 12px 22px !important;
          background: #ff7f00 !important;
          color: #ffffff !important;
          border-radius: 12px !important;
          font-size: 0.88rem !important;
          font-weight: 700 !important;
          text-decoration: none !important;
          box-shadow: 0 4px 20px rgba(255, 127, 0, 0.4) !important;
          transition: all 0.2s ease !important;
          cursor: pointer !important;
          border: none !important;
        }

        .voratoon-btn-primary:hover {
          background: #e65c00 !important;
          box-shadow: 0 6px 26px rgba(255, 127, 0, 0.5) !important;
          transform: translateY(-2px);
        }

        .voratoon-btn-secondary {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px !important;
          padding: 12px 20px !important;
          background: #161f30 !important;
          border: 1px solid #1f2937 !important;
          color: #f8fafc !important;
          border-radius: 12px !important;
          font-size: 0.88rem !important;
          font-weight: 600 !important;
          font-family: inherit !important;
          cursor: pointer !important;
          transition: all 0.2s ease !important;
        }

        .voratoon-btn-secondary:hover {
          background: #1e293b !important;
          border-color: #374151 !important;
          color: #ffffff !important;
          transform: translateY(-2px);
        }

        .voratoon-404-quicklinks {
          display: flex !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 12px !important;
          padding-top: 22px !important;
          border-top: 1px solid #1f2937 !important;
          font-size: 0.82rem !important;
        }

        .voratoon-quicklinks-title {
          color: #94a3b8 !important;
          font-weight: 500 !important;
        }

        .voratoon-quicklink-pill {
          display: inline-flex !important;
          align-items: center !important;
          gap: 6px !important;
          color: #f8fafc !important;
          text-decoration: none !important;
          font-weight: 600 !important;
          transition: all 0.2s ease !important;
          padding: 4px 8px !important;
          border-radius: 6px !important;
        }

        .voratoon-quicklink-pill:hover {
          color: #ff7f00 !important;
          background: rgba(255, 127, 0, 0.1) !important;
        }

        .voratoon-quicklink-dot {
          color: #1f2937 !important;
        }

        @media (max-width: 640px) {
          .voratoon-not-found-card {
            padding: 36px 20px;
          }

          .voratoon-404-actions {
            flex-direction: column;
            width: 100%;
          }

          .voratoon-btn-primary,
          .voratoon-btn-secondary {
            width: 100% !important;
            box-sizing: border-box;
          }
        }
      `}</style>
    </main>
  );
}
