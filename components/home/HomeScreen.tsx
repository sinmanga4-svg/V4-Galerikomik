'use client';

import React from 'react';
import { Series } from '@/lib/types';
import HomeHeroSlider from './HomeHeroSlider';
import HomeReadingHistory from './HomeReadingHistory';
import HomeUpdates from './HomeUpdates';
import HomeSeriesSlider from './HomeSeriesSlider';

interface HomeScreenProps {
  banners: Series[];
  popularToday?: Series[];
  updates: Series[];
  newSeries: Series[];
  completedSeries: Series[];
  announcements: any[];
}

export default function HomeScreen({
  banners,
  updates,
  newSeries,
  completedSeries,
  announcements,
}: HomeScreenProps) {
  return (
    <div className="home-page">
      <main className="container">
        {/* 1. 3D Hero Banner Carousel */}
        {banners.length > 0 && <HomeHeroSlider series={banners} />}

        {/* 2. Reading History (from localStorage) */}
        <HomeReadingHistory />

        {/* 3. Update Section (Interactive Grid / List view) */}
        {updates.length > 0 && <HomeUpdates seriesList={updates} />}

        {/* 7. New Series Section */}
        {newSeries.length > 0 && (
          <HomeSeriesSlider
            title="New Series"
            headerIcon="fa-solid fa-wand-magic-sparkles green-icon"
            viewAllHref="/browse?sort=createdAt"
            seriesList={newSeries}
            badgeType="new"
          />
        )}

        {/* 8. Completed Series Section */}
        {completedSeries.length > 0 && (
          <HomeSeriesSlider
            title="Completed Series"
            headerIcon="fa-solid fa-circle-check"
            viewAllHref="/browse?status=completed"
            seriesList={completedSeries}
            badgeType="completed"
          />
        )}

        {/* Bottom spacer */}
        <div className="page-spacer" />
      </main>
    </div>
  );
}
