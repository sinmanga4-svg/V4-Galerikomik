'use client';

import React, { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';
import { Series } from '@/lib/types';

interface BookmarkButtonProps {
  series: Series;
}

export default function BookmarkButton({ series }: BookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const data = series.data || {};
  const slug = data.slug || String(series.id);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('galeri_bookmarks');
      if (stored) {
        const list = JSON.parse(stored);
        setIsBookmarked(list.some((item: any) => item.slug === slug));
      }
    } catch (e) {
      console.error(e);
    }
  }, [slug]);

  const toggleBookmark = () => {
    try {
      const stored = localStorage.getItem('galeri_bookmarks');
      let list = stored ? JSON.parse(stored) : [];

      if (isBookmarked) {
        list = list.filter((item: any) => item.slug !== slug);
        setIsBookmarked(false);
      } else {
        const newItem = {
          id: series.id,
          slug: slug,
          title: data.title,
          coverImage: data.coverImage,
          format: data.format,
          rating: data.rating,
          savedAt: Date.now(),
        };
        list.unshift(newItem);
        setIsBookmarked(true);
      }

      localStorage.setItem('galeri_bookmarks', JSON.stringify(list));
    } catch (e) {
      console.error('Error toggling bookmark:', e);
    }
  };

  return (
    <button
      onClick={toggleBookmark}
      className={isBookmarked ? 'btn-primary' : 'btn-secondary'}
      style={{
        padding: '12px 20px',
        fontSize: '0.92rem',
        cursor: 'pointer',
      }}
    >
      <Bookmark size={18} fill={isBookmarked ? '#ffffff' : 'none'} />
      {isBookmarked ? 'Tersimpan' : 'Bookmark'}
    </button>
  );
}
