'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Flame, Zap, Compass, Crown, Bookmark, Moon, Sun } from 'lucide-react';
import SearchModal from './SearchModal';
import { useTheme } from './ThemeProvider';

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);


  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrolled = window.scrollY > 20;
          setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard shortcut Ctrl+K to open search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home', icon: Flame },
    { href: '/updates', label: 'Update', icon: Zap },
    { href: '/browse', label: 'Browse', icon: Compass },
    { href: '/ranking', label: 'Ranking', icon: Crown },
    { href: '/library', label: 'Library', icon: Bookmark },
  ];

  if (pathname.includes('/chapter/')) {
    return null;
  }



  return (
    <>

      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 'var(--app-desktop-header-height)',
          zIndex: 100,
          background: isScrolled
            ? (theme === 'light' ? 'rgba(255, 255, 255, 0.95)' : 'rgba(10, 14, 23, 0.95)')
            : 'var(--app-header)',
          backdropFilter: 'blur(16px)',
          borderBottom: isScrolled
            ? '1px solid var(--app-border)'
            : (theme === 'light' ? '1px solid rgba(0, 0, 0, 0.06)' : '1px solid rgba(255, 255, 255, 0.05)'),
          transition: 'all 0.3s ease',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          {/* Brand Logo & Desktop Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
            <Link
              href="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <img
                src={theme === 'light' ? '/logo/logo-light.png' : '/logo/logo-dark.png'}
                alt="GaleriKomik"
                className="navbar-brand-logo"
                style={{
                  height: '34px',
                  maxHeight: '34px',
                  width: 'auto',
                  objectFit: 'contain',
                  filter: theme === 'light' ? 'none' : 'drop-shadow(0 2px 10px rgba(255, 127, 0, 0.35))',
                }}
              />
            </Link>


            {/* Desktop Navigation Links */}
            <nav style={{ display: 'none', alignItems: 'center', gap: '4px' }} className="desktop-nav">
              {navLinks.map((link) => {
                const isActive =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname === link.href || pathname.startsWith(link.href.split('?')[0]);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.92rem',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#ff7f00' : 'var(--app-text-muted)',
                      background: isActive ? 'rgba(255, 127, 0, 0.12)' : 'transparent',
                      transition: 'all 0.2s ease',
                      position: 'relative',
                    }}
                    className="nav-hover-item"
                  >
                    {link.label}
                    {isActive && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          width: '18px',
                          height: '2px',
                          background: '#ff7f00',
                          borderRadius: '2px',
                        }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Header Right Actions */}
          <div
            className="header-right-actions"
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              flexShrink: 0,
            }}
          >
            {/* Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              title="Cari series (Ctrl/Cmd+K)"
              className="action-icon-btn"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'var(--app-surface-subtle)',
                border: '1px solid var(--app-border)',
                color: 'var(--app-text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                padding: 0,
              }}
            >
              <Search size={17} />
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              title={theme === 'light' ? 'Ganti ke Mode Gelap' : 'Ganti ke Mode Terang'}
              className="action-icon-btn"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'var(--app-surface-subtle)',
                border: '1px solid var(--app-border)',
                color: 'var(--app-text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                padding: 0,
              }}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} color="#fbbf24" />}
            </button>
          </div>
        </div>
      </header>

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />


      <style jsx global>{`
        .navbar-brand-logo {
          height: 30px;
          width: auto;
          object-fit: contain;
          transition: height 0.2s ease;
        }

        .header-right-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .action-icon-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--app-border, #1f2937);
          color: var(--app-text-muted);
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .action-icon-btn:hover {
          background: rgba(255, 127, 0, 0.15) !important;
          border-color: rgba(255, 127, 0, 0.4) !important;
          color: #ff7f00 !important;
        }

        .navbar-profile-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          overflow: hidden;
          background: #1a2234;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .nav-hover-item:hover {
          color: #fff !important;
        }

        @media (min-width: 769px) {
          .desktop-nav {
            display: flex !important;
          }
          .mobile-menu-btn {
            display: none !important;
          }
          .navbar-brand-logo {
            height: 32px;
          }
          .header-right-actions {
            gap: 10px;
          }
          .action-icon-btn {
            width: 38px;
            height: 38px;
          }
          .navbar-profile-btn {
            width: 36px;
            height: 36px;
            margin-left: 4px;
          }
        }

        @media (max-width: 768px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-btn {
            display: none !important;
          }
          .btn-premium {
            display: none !important;
          }
          .navbar-brand-logo {
            height: 24px !important;
            max-width: 110px !important;
          }
          .header-right-actions {
            gap: 5px !important;
          }
          .action-icon-btn {
            width: 32px !important;
            height: 32px !important;
          }
          .action-icon-btn svg {
            width: 15px !important;
            height: 15px !important;
          }
          .navbar-profile-btn {
            width: 30px !important;
            height: 30px !important;
            margin-left: 0 !important;
          }
        }
      `}</style>
    </>
  );
}
