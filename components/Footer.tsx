'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronUp } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import Histats from '@/components/Histats';

export default function Footer() {
  const pathname = usePathname();
  const { theme } = useTheme();

  // On chapter reader, render only hidden tracking so reader has maximum focus
  if (pathname && (pathname.includes('/chapter/') || pathname.startsWith('/reader'))) {
    return <Histats />;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="simple-site-footer">
      {/* Hidden Histats analytics tracker */}
      <Histats />

      <div className="simple-footer-container">
        {/* Top: Brand & Quick Links */}
        <div className="simple-footer-top">
          <div className="simple-footer-brand">
            <Link href="/" className="simple-footer-logo-link" aria-label="GaleriKomik Beranda">
              <img
                src={theme === 'light' ? '/logo/logo-light.png' : '/logo/logo-dark.png'}
                alt="GaleriKomik"
                className="simple-footer-logo-img"
              />
            </Link>
            <p className="simple-footer-desc">
              Platform baca manga, manhwa, dan manhua subtitle Indonesia dengan pembaruan harian terlengkap.
            </p>
          </div>

          <nav className="simple-footer-nav" aria-label="Navigasi Footer">
            <Link href="/" className="simple-footer-link">Beranda</Link>
            <Link href="/updates" className="simple-footer-link">Update</Link>
            <Link href="/browse" className="simple-footer-link">Browse</Link>
            <Link href="/ranking" className="simple-footer-link">Ranking</Link>
            <Link href="/library" className="simple-footer-link">Library</Link>
          </nav>
        </div>

        {/* Divider */}
        <div className="simple-footer-divider" />

        {/* Bottom: Copyright & Back to Top */}
        <div className="simple-footer-bottom">
          <p className="simple-footer-copy">
            © {new Date().getFullYear()} <strong>GaleriKomik</strong>. Seluruh komik dan ilustrasi adalah hak cipta dari kreator dan penerbit masing-masing.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="simple-scroll-top-btn"
            title="Kembali ke atas"
            aria-label="Kembali ke atas"
          >
            <span>Ke Atas</span>
            <ChevronUp size={16} />
          </button>
        </div>
      </div>

      <style jsx>{`
        .simple-site-footer {
          position: relative;
          background: var(--app-surface-subtle, #0b0f19);
          border-top: 1px solid var(--app-border, rgba(255, 255, 255, 0.08));
          padding: 40px 0 32px;
          margin-top: 60px;
          color: var(--app-text-muted, #94a3b8);
          font-family: inherit;
        }

        :global(html[data-theme='light']) .simple-site-footer {
          background: #f8fafc;
          border-top: 1px solid rgba(0, 0, 0, 0.08);
          color: #64748b;
        }

        .simple-footer-container {
          max-width: 1240px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .simple-footer-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 24px;
        }

        .simple-footer-brand {
          max-width: 460px;
        }

        .simple-footer-logo-link {
          display: inline-flex;
          align-items: center;
          margin-bottom: 12px;
          text-decoration: none;
        }

        .simple-footer-logo-img {
          height: 34px;
          width: auto;
          object-fit: contain;
        }

        .simple-footer-desc {
          margin: 0;
          font-size: 0.88rem;
          line-height: 1.55;
          color: var(--app-text-muted, #94a3b8);
        }

        :global(html[data-theme='light']) .simple-footer-desc {
          color: #64748b;
        }

        .simple-footer-nav {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }

        .simple-footer-link {
          color: var(--app-text, #e2e8f0);
          text-decoration: none;
          font-size: 0.92rem;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        :global(html[data-theme='light']) .simple-footer-link {
          color: #1e293b;
        }

        .simple-footer-link:hover {
          color: #ff7f00 !important;
        }

        .simple-footer-divider {
          height: 1px;
          background: var(--app-border, rgba(255, 255, 255, 0.08));
          margin: 28px 0 22px;
        }

        :global(html[data-theme='light']) .simple-footer-divider {
          background: rgba(0, 0, 0, 0.08);
        }

        .simple-footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        .simple-footer-copy {
          margin: 0;
          font-size: 0.82rem;
          color: var(--app-text-muted, #94a3b8);
          line-height: 1.5;
        }

        :global(html[data-theme='light']) .simple-footer-copy {
          color: #64748b;
        }

        .simple-footer-copy strong {
          color: var(--app-text, #f1f5f9);
        }

        :global(html[data-theme='light']) .simple-footer-copy strong {
          color: #0f172a;
        }

        .simple-scroll-top-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 20px;
          background: var(--app-surface, rgba(255, 255, 255, 0.06));
          border: 1px solid var(--app-border, rgba(255, 255, 255, 0.1));
          color: var(--app-text, #e2e8f0);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        :global(html[data-theme='light']) .simple-scroll-top-btn {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          color: #334155;
        }

        .simple-scroll-top-btn:hover {
          background: rgba(255, 127, 0, 0.15);
          border-color: rgba(255, 127, 0, 0.4);
          color: #ff7f00;
        }

        @media (max-width: 768px) {
          .simple-site-footer {
            padding: 32px 0 90px; /* Extra bottom padding so mobile bottom nav doesn't overlap */
          }

          .simple-footer-top {
            flex-direction: column;
            align-items: flex-start;
          }

          .simple-footer-nav {
            gap: 14px;
          }

          .simple-footer-bottom {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </footer>
  );
}
