'use client';

import React from 'react';
import { MessageSquare, ThumbsUp, Coffee, ExternalLink } from 'lucide-react';

export default function SocialBento() {
  const cards = [
    {
      id: 'discord',
      title: 'Komunitas Discord',
      subtitle: 'Diskusi seru & update tercepat',
      link: 'https://discord.gg/xa6K6txywZ',
      actionText: 'Gabung Server',
      color: '#5865F2',
      bgGlow: 'rgba(88, 101, 242, 0.15)',
      borderColor: 'rgba(88, 101, 242, 0.35)',
      icon: MessageSquare,
    },
    {
      id: 'facebook',
      title: 'Facebook Fanpage',
      subtitle: 'Ikuti info & berita komik terbaru',
      link: 'https://facebook.com/VoratoonID',
      actionText: 'Ikuti Kami',
      color: '#1877F2',
      bgGlow: 'rgba(24, 119, 242, 0.15)',
      borderColor: 'rgba(24, 119, 242, 0.35)',
      icon: ThumbsUp,
    },
    {
      id: 'donate',
      title: 'Dukung VoraToon',
      subtitle: 'Bantu donasi server & translator',
      link: 'https://fansku.id/voratoon',
      actionText: 'Kirim Donasi',
      color: '#ffaa00',
      bgGlow: 'rgba(255, 170, 0, 0.15)',
      borderColor: 'rgba(255, 170, 0, 0.35)',
      icon: Coffee,
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '12px',
        marginBottom: '36px',
      }}
      className="social-bento-grid"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <a
            key={card.id}
            href={card.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              borderRadius: '14px',
              backgroundColor: 'var(--app-surface)',
              border: `1px solid ${card.borderColor}`,
              boxShadow: `0 8px 24px ${card.bgGlow}`,
              textDecoration: 'none',
              transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
              position: 'relative',
              overflow: 'hidden',
            }}
            className="social-card-item"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', zIndex: 1 }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  backgroundColor: card.bgGlow,
                  color: card.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={22} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <h4 style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--app-text)' }}>
                  {card.title}
                </h4>

                <p style={{ fontSize: '0.76rem', color: 'var(--app-text-muted)' }}>
                  {card.subtitle}
                </p>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: card.color,
                zIndex: 1,
              }}
            >
              <span>{card.actionText}</span>
              <ExternalLink size={13} />
            </div>
          </a>
        );
      })}

      <style jsx global>{`
        .social-card-item:hover {
          transform: translateY(-3px);
          filter: brightness(1.1);
        }
      `}</style>
    </div>
  );
}
