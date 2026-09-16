'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Zap, Compass, Bookmark, Crown } from 'lucide-react';

export default function MobileBottomNav() {
  const pathname = usePathname();

  // Hide bottom nav when on chapter reader page so reader has full screen space
  if (pathname.includes('/chapter/')) {
    return null;
  }

  const items = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/updates', label: 'Update', icon: Zap },
    { href: '/browse', label: 'Browse', icon: Compass },
    { href: '/ranking', label: 'Ranking', icon: Crown },
    { href: '/library', label: 'Library', icon: Bookmark },
  ];


  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'var(--app-bottom-nav-height)',
        background: 'var(--app-header)',
        backdropFilter: 'blur(16px)',
        borderTop: '1px solid var(--app-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 90,
        padding: '0 8px',
      }}
      className="mobile-bottom-nav"
    >
      {items.map((item) => {
        const isActive =
          item.href === '/'
            ? pathname === '/'
            : pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href.split('?')[0]));
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              padding: '6px 14px',
              borderRadius: '12px',
              color: isActive ? 'var(--app-accent)' : 'var(--app-text-muted)',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              flex: 1,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: isActive ? 'scale(1.1)' : 'scale(1)',
                transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: isActive ? 700 : 500,
                letterSpacing: '0.2px',
              }}
            >
              {item.label}
            </span>
          </Link>
        );
      })}

      <style jsx>{`
        @media (min-width: 769px) {
          .mobile-bottom-nav {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  );
}
