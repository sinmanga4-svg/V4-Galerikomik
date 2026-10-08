'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Histats from '@/components/Histats';

export default function Footer() {
  const pathname = usePathname();

  // On chapter reader, render only hidden tracking so reader has maximum focus
  if (pathname && (pathname.includes('/chapter/') || pathname.startsWith('/reader'))) {
    return <Histats />;
  }

  return (
    <footer className="komiku-footer">
      {/* Hidden Histats analytics tracker */}
      <Histats />

      <div className="komiku-footer-container">
        {/* Top: Square App Logo */}
        <div className="komiku-footer-logo-wrap">
          <Link href="/" aria-label="GaleriKomik Beranda" className="komiku-footer-logo-link">
            <img
              src="/logo/galerikomik-icon-512.png"
              alt="GaleriKomik"
              className="komiku-footer-logo-img"
            />
          </Link>
        </div>

        {/* Middle: Copyright Text */}
        <div className="komiku-footer-copyright">
          Copyright @ Galerikomik.cyou. All right reserved.
        </div>

        {/* Bottom: Links with Pipe Separator */}
        <nav className="komiku-footer-links" aria-label="Footer Navigation">
          <Link href="/browse" className="footer-nav-link">Baca Komik</Link>
          <span className="footer-pipe">|</span>

          <Link href="/browse?format=manga" className="footer-nav-link">Baca Manga</Link>
          <span className="footer-pipe">|</span>

          <Link href="/browse?format=manhwa" className="footer-nav-link">Baca Manhwa</Link>
          <span className="footer-pipe">|</span>

          <Link href="/browse?format=manhua" className="footer-nav-link">Baca Manhua</Link>
          <span className="footer-pipe">|</span>

          <Link href="/dmca" className="footer-nav-link">DMCA</Link>
          <span className="footer-pipe">|</span>

          <Link href="/tos" className="footer-nav-link">Terms of Usage</Link>
          <span className="footer-pipe">|</span>

          <Link href="/privacy-policy" className="footer-nav-link">Privacy Policy</Link>
          <span className="footer-pipe">|</span>

          <Link href="/contact-us" className="footer-nav-link">Contact Us</Link>
        </nav>
      </div>

      <style jsx>{`
        .komiku-footer {
          position: relative;
          background: var(--app-surface-subtle, #090d16);
          border-top: 1px solid var(--app-border, rgba(255, 255, 255, 0.06));
          padding: 36px 16px 36px;
          margin-top: 48px;
          color: var(--app-text-muted, #94a3b8);
          font-family: inherit;
          text-align: center;
        }

        :global(html[data-theme='light']) .komiku-footer {
          background: #ffffff;
          border-top: 1px solid #e2e8f0;
          color: #64748b;
        }

        .komiku-footer-container {
          max-width: 960px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
        }

        .komiku-footer-logo-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .komiku-footer-logo-link {
          display: inline-block;
          transition: transform 0.2s ease, opacity 0.2s ease;
        }

        .komiku-footer-logo-link:hover {
          transform: scale(1.06);
          opacity: 0.95;
        }

        .komiku-footer-logo-img {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          object-fit: cover;
          box-shadow: 0 4px 12px rgba(255, 127, 0, 0.25);
        }

        .komiku-footer-copyright {
          font-size: 0.88rem;
          color: var(--app-text-muted, #94a3b8);
          font-weight: 500;
          letter-spacing: 0.2px;
        }

        :global(html[data-theme='light']) .komiku-footer-copyright {
          color: #64748b;
        }

        .komiku-footer-links {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 8px 10px;
          font-size: 0.86rem;
          line-height: 1.6;
        }

        .footer-nav-link {
          color: var(--app-text-muted, #94a3b8);
          text-decoration: none;
          transition: color 0.18s ease;
        }

        :global(html[data-theme='light']) .footer-nav-link {
          color: #475569;
        }

        .footer-nav-link:hover {
          color: #ff7f00 !important;
          text-decoration: underline;
        }

        .footer-pipe {
          color: rgba(255, 255, 255, 0.2);
          user-select: none;
        }

        :global(html[data-theme='light']) .footer-pipe {
          color: #cbd5e1;
        }

        @media (max-width: 768px) {
          .komiku-footer {
            padding: 30px 14px 90px; /* Extra bottom space for mobile bottom bar */
          }

          .komiku-footer-copyright {
            font-size: 0.82rem;
          }

          .komiku-footer-links {
            font-size: 0.8rem;
            gap: 6px 8px;
          }
        }
      `}</style>
    </footer>
  );
}
