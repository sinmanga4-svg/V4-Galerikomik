'use client';

import React from 'react';

const SOCIAL_ITEMS = [
  {
    id: 'discord',
    title: 'Join Discord',
    subtitle: 'Diskusi & Update Cepat',
    href: 'https://discord.gg/xa6K6txywZ',
    icon: 'fa-brands fa-discord',
  },
  {
    id: 'facebook',
    title: 'Halaman Facebook',
    subtitle: 'Komunitas & Berita',
    href: 'https://www.facebook.com/voratoonid',
    icon: 'fa-brands fa-facebook-f',
  },
  {
    id: 'donate',
    title: 'Donasi Kreator',
    subtitle: 'Dukung Server VoraToon',
    href: 'https://fansku.id/voratoon',
    icon: 'fa-solid fa-hand-holding-heart',
  },
];

export default function HomeSocialBento() {
  return (
    <section className="section social-section" aria-label="Social media">
      <div className="social-bento-grid">
        {SOCIAL_ITEMS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`social-card card-${item.id}`}
            aria-label={`${item.title}: ${item.subtitle}`}
          >
            <span className="social-content">
              <span className="social-icon-wrapper">
                <i className={item.icon} />
              </span>
              <span className="social-text">
                <span className="social-title">{item.title}</span>
                <span className="social-subtitle">{item.subtitle}</span>
              </span>
            </span>
            <i className="fa-solid fa-arrow-right social-arrow" />
          </a>
        ))}
      </div>
    </section>
  );
}
