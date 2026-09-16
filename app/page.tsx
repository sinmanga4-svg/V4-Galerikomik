import React from 'react';
import {
  getBanners,
  getUpdatesWithChapters,
  getNewSeries,
  getCompletedSeries,
  getAnnouncements,
} from '@/lib/api';
import HomeScreen from '@/components/home/HomeScreen';
import './home.css';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [
    banners,
    updatesRes,
    newSeries,
    completedRes,
    announcements,
  ] = await Promise.all([
    getBanners(),
    getUpdatesWithChapters(1, 30),
    getNewSeries(10),
    getCompletedSeries(1, 10),
    getAnnouncements(3),
  ]);

  const updatesList = updatesRes?.data || [];
  const completedList = completedRes?.data || [];

  return (
    <HomeScreen
      banners={banners}
      updates={updatesList}
      newSeries={newSeries}
      completedSeries={completedList}
      announcements={announcements}
    />
  );
}
