'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Home,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Menu,
  Sun,
  Moon,
  AlertTriangle,
  ArrowUp,
  Loader2,
  Play,
  Pause,
  ChevronsDown,
  Minus,
  Plus,
  X,
  Zap,
  FileDown,
} from 'lucide-react';
import { Chapter, Series } from '@/lib/types';
import { useTheme } from './ThemeProvider';
import { downloadChapterAsPDF, DownloadProgress } from '@/lib/pdfDownloader';
import PdfDownloadModal from './PdfDownloadModal';

interface ChapterReaderProps {
  series: Series;
  currentChapter: Chapter;
  allChapters: Chapter[];
}

export default function ChapterReader({
  series,
  currentChapter,
  allChapters,
}: ChapterReaderProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [showBars, setShowBars] = useState(true);
  const [isChapterMenuOpen, setIsChapterMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const lastScrollY = useRef(0);

  // Auto Scroll States (Speed 1 - 10)
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(3);
  const [showAutoScrollWidget, setShowAutoScrollWidget] = useState(false);

  const autoScrollRef = useRef<{
    lastTimestamp: number;
    subPixelY: number;
    reqId: number | null;
  }>({ lastTimestamp: 0, subPixelY: 0, reqId: null });

  // Speed level to pixels per second (1: ~30px/s up to 10: ~520px/s)
  const speedTable: Record<number, number> = {
    1: 30,
    2: 55,
    3: 85,
    4: 125,
    5: 170,
    6: 225,
    7: 290,
    8: 360,
    9: 440,
    10: 520,
  };

  // Smooth Auto Scroll Loop with sub-pixel accumulation for 60-144fps smooth scrolling
  useEffect(() => {
    if (!isAutoScrolling) {
      if (autoScrollRef.current.reqId) {
        cancelAnimationFrame(autoScrollRef.current.reqId);
        autoScrollRef.current.reqId = null;
      }
      return;
    }

    const pxPerSec = speedTable[scrollSpeed] || 85;
    autoScrollRef.current.lastTimestamp = performance.now();
    autoScrollRef.current.subPixelY = 0;

    const step = (timestamp: number) => {
      const elapsed = (timestamp - autoScrollRef.current.lastTimestamp) / 1000;
      autoScrollRef.current.lastTimestamp = timestamp;

      // Filter out giant pauses (e.g. background tab)
      if (elapsed > 0 && elapsed < 0.1) {
        const distance = pxPerSec * elapsed;
        autoScrollRef.current.subPixelY += distance;
        const movePx = Math.floor(autoScrollRef.current.subPixelY);
        if (movePx >= 1) {
          window.scrollBy(0, movePx);
          autoScrollRef.current.subPixelY -= movePx;
        }
      }

      // Check if reached bottom of page
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 6) {
        setIsAutoScrolling(false);
        return;
      }

      autoScrollRef.current.reqId = requestAnimationFrame(step);
    };

    autoScrollRef.current.reqId = requestAnimationFrame(step);

    return () => {
      if (autoScrollRef.current.reqId) {
        cancelAnimationFrame(autoScrollRef.current.reqId);
        autoScrollRef.current.reqId = null;
      }
    };
  }, [isAutoScrolling, scrollSpeed]);

  const startAutoScroll = (speed?: number) => {
    if (speed !== undefined) setScrollSpeed(speed);
    setIsAutoScrolling(true);
    setShowAutoScrollWidget(false);
    setShowBars(false);
  };

  const pauseAutoScroll = () => {
    setIsAutoScrolling(false);
    setShowAutoScrollWidget(true);
    setShowBars(true);
  };

  const toggleAutoScroll = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isAutoScrolling) {
      pauseAutoScroll();
    } else {
      startAutoScroll();
    }
  };

  const closeAutoScroll = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsAutoScrolling(false);
    setShowAutoScrollWidget(false);
  };

  const changeSpeed = (newSpeed: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setScrollSpeed(Math.min(10, Math.max(1, newSpeed)));
  };

  const menuRef = useRef<HTMLDivElement>(null);
  const seriesData = series.data || {};
  const seriesSlug = seriesData.slug || String(series.id);
  const currentIdxStr = String(currentChapter.chapterIndex ?? currentChapter.data?.index ?? currentChapter.data?.slug ?? '1');

  // Helper to extract images from all possible formats
  const extractImages = (ch: Chapter | null | undefined): string[] => {
    if (!ch) return [];
    // 1. data.images (array of image URLs from Voratoon API)
    if (Array.isArray(ch.data?.images) && ch.data.images.length > 0) {
      return ch.data.images.filter((img) => typeof img === 'string' && img.trim().length > 0);
    }
    // 2. ch.images (if directly on chapter object)
    if (Array.isArray((ch as any).images) && (ch as any).images.length > 0) {
      return (ch as any).images.filter((img: any) => typeof img === 'string' && img.trim().length > 0);
    }
    // 3. dataImages dictionary
    const imagesObj = ch.dataImages || {};
    const keys = Object.keys(imagesObj);
    if (keys.length > 0) {
      return keys
        .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
        .map((k) => imagesObj[k])
        .filter((img) => typeof img === 'string' && img.trim().length > 0);
    }
    return [];
  };

  const initialImages = extractImages(currentChapter);
  const [chapterImages, setChapterImages] = useState<string[]>(initialImages);
  const [isLoadingImages, setIsLoadingImages] = useState(initialImages.length === 0);

  // Client-side fallback: jika gambar belum terisi saat render awal, fetch dari API
  useEffect(() => {
    const directImages = extractImages(currentChapter);
    if (directImages.length > 0) {
      setChapterImages(directImages);
      setIsLoadingImages(false);
      return;
    }

    let isMounted = true;
    setIsLoadingImages(true);
    fetch(`/api/voratoon/series/${encodeURIComponent(seriesSlug)}/chapters/${encodeURIComponent(currentIdxStr)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        const fetchedCh = data?.data || data;
        const imgs = extractImages(fetchedCh);
        setChapterImages(imgs);
        setIsLoadingImages(false);
      })
      .catch((err) => {
        console.error('Failed to fetch chapter images client-side:', err);
        if (isMounted) setIsLoadingImages(false);
      });

    return () => {
      isMounted = false;
    };
  }, [seriesSlug, currentIdxStr, currentChapter]);

  const images = chapterImages;

  // PDF Download States
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<DownloadProgress | null>(null);
  const pdfAbortControllerRef = useRef<AbortController | null>(null);

  const handleDownloadPdf = async () => {
    if (images.length === 0) {
      alert('Gambar chapter sedang dimuat, mohon tunggu sebentar.');
      return;
    }

    const abortController = new AbortController();
    pdfAbortControllerRef.current = abortController;
    setIsPdfModalOpen(true);
    setPdfProgress({
      current: 0,
      total: images.length,
      percent: 0,
      phase: 'preparing',
    });

    try {
      await downloadChapterAsPDF({
        seriesTitle: seriesData.title || 'Comic',
        chapterIndex: currentIdxStr,
        imageUrls: images,
        signal: abortController.signal,
        onProgress: (progress) => {
          setPdfProgress(progress);
        },
      });
    } catch (err: any) {
      if (abortController.signal.aborted) {
        setIsPdfModalOpen(false);
        return;
      }
      setPdfProgress({
        current: 0,
        total: images.length,
        percent: 0,
        phase: 'error',
        errorMsg: err?.message || 'Gagal mengunduh chapter sebagai PDF.',
      });
    }
  };

  const handleCancelPdfDownload = () => {
    if (pdfAbortControllerRef.current) {
      pdfAbortControllerRef.current.abort();
      pdfAbortControllerRef.current = null;
    }
    setIsPdfModalOpen(false);
    setPdfProgress(null);
  };

  // Sort chapters numerically
  const sortedChapters = [...allChapters].sort((a, b) => {
    const aVal = a.chapterIndex ?? a.data?.index ?? 0;
    const bVal = b.chapterIndex ?? b.data?.index ?? 0;
    return (parseFloat(String(aVal)) || 0) - (parseFloat(String(bVal)) || 0);
  });

  const currentChIndexInList = sortedChapters.findIndex(
    (c) => String(c.chapterIndex ?? c.data?.index) === currentIdxStr
  );

  const prevChapter = currentChIndexInList > 0 ? sortedChapters[currentChIndexInList - 1] : null;
  const nextChapter =
    currentChIndexInList < sortedChapters.length - 1
      ? sortedChapters[currentChIndexInList + 1]
      : null;

  // Save to Reading History in localStorage & Cloudflare D1
  useEffect(() => {
    try {
      const historyStr = localStorage.getItem('galeri_history');
      let history = historyStr ? JSON.parse(historyStr) : [];
      history = history.filter((h: any) => h.seriesSlug !== seriesSlug);
      history.unshift({
        seriesId: series.id,
        seriesSlug: seriesSlug,
        title: seriesData.title,
        coverImage: seriesData.coverImage,
        chapterIndex: currentIdxStr,
        readAt: Date.now(),
      });
      localStorage.setItem('galeri_history', JSON.stringify(history.slice(0, 50)));

      // Sync to Cloudflare D1
      fetch('/api/user/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seriesSlug: seriesSlug,
          seriesTitle: seriesData.title,
          seriesCover: seriesData.coverImage,
          chapterIndex: currentIdxStr,
          totalChapters: seriesData.totalChapters || allChapters.length,
        }),
      }).catch(() => {});
    } catch (e) {
      console.error(e);
    }
  }, [seriesSlug, currentIdxStr, series.id, seriesData.title, seriesData.coverImage, seriesData.totalChapters, allChapters.length]);

  // Scroll listener: di-throttle dengan requestAnimationFrame dan state guard
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const shouldShowTop = currentScrollY > 400;
          setShowScrollTop((prev) => (prev !== shouldShowTop ? shouldShowTop : prev));

          if (Math.abs(currentScrollY - lastScrollY.current) > 15) {
            if (!isAutoScrolling) {
              setShowBars((prev) => (prev ? false : prev));
              setIsChapterMenuOpen(false);
            }
          }
          lastScrollY.current = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAutoScrolling]);

  // Handler klik di layar untuk memunculkan / menyembunyikan bar
  const handleToggleBars = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // Jangan toggle jika user mengklik tombol, link, input, atau widget controls
    if (target.closest('button, a, input, textarea, select, .reader-autoscroll-panel, .reader-screen_scrollControls__Gvjot')) {
      return;
    }
    if (isAutoScrolling) {
      pauseAutoScroll();
      return;
    }
    setShowBars((prev) => !prev);
  };


  // Close chapter dropdown menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsChapterMenuOpen(false);
      }
    };
    if (isChapterMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isChapterMenuOpen]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  return (
    <div className="reader-page-wrapper reader-screen_page__9kJUJ" onClick={handleToggleBars}>
      {/* 1. TOP NAVBAR (Voratoon Style) */}
      <header className={`reader-screen_topNavbar__LFG3s ${!showBars ? 'reader-screen_topNavbarHidden__Hn2k1' : ''}`}>



        <div className="reader-screen_topLeft__iGWRc">
          {/* Home Button */}
          <Link
            href="/"
            className="reader-screen_iconButton__PRiDh"
            aria-label="Kembali ke beranda"
            title="Kembali ke beranda"
          >
            <Home size={17} />
          </Link>

          {/* Series Detail Button (Mobile) */}
          <Link
            href={`/series/${encodeURIComponent(seriesSlug)}`}
            className="reader-screen_iconButton__PRiDh reader-screen_mobileSeriesLink__ilYoA"
            aria-label={`Buka halaman komik ${seriesData.title}`}
            title="Detail Komik"
          >
            <BookOpen size={17} />
          </Link>

          {/* Series Block (Desktop) */}
          <div className="reader-screen_seriesBlock__XBnlN">
            <img
              src={seriesData.coverImage}
              alt={seriesData.title}
              className="reader-screen_seriesThumbnail__c9A_t"
            />
            <div className="reader-screen_seriesInfo__1P5do">
              <Link
                href={`/series/${encodeURIComponent(seriesSlug)}`}
                className="reader-screen_seriesTitle__UiO4t"
                title={seriesData.title}
              >
                {seriesData.title}
              </Link>
              <strong>Chapter {currentIdxStr}</strong>
            </div>
          </div>
        </div>

        {/* Top Right Actions */}
        <div className="reader-screen_topActions__Q183_">
          {/* Auto Scroll Header Button */}
          <button
            className={`reader-screen_iconButton__PRiDh ${isAutoScrolling ? 'reader-screen_iconButtonActive__accent' : ''}`}
            type="button"
            onClick={(e) => toggleAutoScroll(e)}
            aria-label="Auto Scroll"
            title={isAutoScrolling ? `Auto Scroll Aktif (${scrollSpeed}x) - Klik untuk jeda` : 'Mulai Auto Scroll'}
          >
            <ChevronsDown size={17} className={isAutoScrolling ? 'text-orange-glow' : ''} />
          </button>

          {/* Download Chapter PDF Button */}
          <button
            className="reader-screen_iconButton__PRiDh"
            type="button"
            onClick={handleDownloadPdf}
            aria-label="Download Chapter PDF"
            title="Download Chapter ini sebagai PDF"
          >
            <FileDown size={17} />
          </button>

          <button
            className="reader-screen_iconButton__PRiDh"
            type="button"
            onClick={toggleTheme}
            aria-label="Ubah tema"
            title={theme === 'light' ? 'Ganti ke Mode Gelap' : 'Ganti ke Mode Terang'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>


          <button
            className="reader-screen_iconButton__PRiDh"
            type="button"
            onClick={() => alert('Terima kasih, laporan chapter telah dikirim ke admin.')}
            aria-label="Laporkan chapter"
            title="Laporkan chapter bermasalah"
          >
            <AlertTriangle size={16} />
          </button>
        </div>
      </header>

      {/* 2. MAIN COMIC READER CONTENT (0px Gap Webtoon Stack) */}
      <main className="reader-screen_readerContent__xm8kN" onClick={handleToggleBars}>
        {images.length > 0 ? (
          images.map((imgUrl, i) => (
            <img
              key={i}
              src={imgUrl}
              alt={`Halaman ${i + 1}`}
              loading={i < 4 ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              className="reader-screen_chapterPage__R1m7r"
              style={{ cursor: 'pointer' }}
              onClick={handleToggleBars}
            />
          ))
        ) : isLoadingImages ? (
          <div
            style={{
              padding: '100px 20px',
              textAlign: 'center',
              color: 'var(--reader-text-muted)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#ff7f00' }} />
            <p style={{ fontSize: '1rem', color: '#fff', fontWeight: 600 }}>Memuat halaman komik...</p>
          </div>
        ) : (
          <div
            style={{
              padding: '80px 20px',
              textAlign: 'center',
              color: 'var(--reader-text-muted)',
              background: 'var(--reader-surface)',
              borderRadius: '12px',
              margin: '40px 20px',
              border: '1px solid var(--reader-border)',
              maxWidth: '600px',
            }}
          >
            <p style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '8px', fontWeight: 700 }}>
              Gambar chapter belum tersedia untuk saat ini.
            </p>
            <p style={{ fontSize: '0.88rem' }}>
              Silakan coba chapter lain atau refresh halaman beberapa saat lagi.
            </p>
          </div>
        )}

        {/* 3. INLINE CHAPTER AREA (End of Chapter Nav & Grid) */}
        <div className="reader-screen_inlineChapterArea__GI5ef">
          {/* Large Prev / Next Buttons */}
          <nav className="reader-screen_inlineChapterNavigation__kcdGb">
            {prevChapter ? (
              <Link
                href={`/series/${encodeURIComponent(seriesSlug)}/chapter/${encodeURIComponent(String(prevChapter.chapterIndex ?? prevChapter.data?.index ?? '1'))}`}
                className="reader-screen_inlineNavButton__q017Z"
              >
                <ChevronLeft size={18} />
                Prev Chapter
              </Link>
            ) : (
              <span className="reader-screen_inlineNavButton__q017Z reader-screen_disabled___0Ohr">
                <ChevronLeft size={18} />
                Prev Chapter
              </span>
            )}

            {nextChapter ? (
              <Link
                href={`/series/${encodeURIComponent(seriesSlug)}/chapter/${encodeURIComponent(String(nextChapter.chapterIndex ?? nextChapter.data?.index ?? '1'))}`}
                className="reader-screen_inlineNavButton__q017Z"
              >
                Next Chapter
                <ChevronRight size={18} />
              </Link>
            ) : (
              <span className="reader-screen_inlineNavButton__q017Z reader-screen_disabled___0Ohr">
                Next Chapter
                <ChevronRight size={18} />
              </span>
            )}
          </nav>

          {/* Download Chapter PDF Inline Banner */}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '2px 0 10px' }}>
            <button
              type="button"
              onClick={handleDownloadPdf}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                width: '100%',
                maxWidth: '360px',
                padding: '11px 20px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 127, 0, 0.35)',
                background: 'rgba(255, 127, 0, 0.1)',
                color: '#ff9933',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              className="inline-download-pdf-btn"
            >
              <FileDown size={16} />
              <span>Download Chapter {currentIdxStr} (PDF)</span>
            </button>
          </div>
        </div>
      </main>

      {/* 5. FLOATING AUTO SCROLL WIDGET CONTROLLER (Hilang saat aktif scroll, muncul saat jeda/pengaturan) */}
      {showAutoScrollWidget && !isAutoScrolling && (
        <div
          className="reader-autoscroll-panel"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Play/Start Button */}
          <button
            type="button"
            onClick={() => startAutoScroll()}
            className="autoscroll-toggle-btn"
            title="Mulai Auto Scroll"
            aria-label="Mulai Auto Scroll"
          >
            <Play size={15} className="play-icon-offset" />
          </button>

          {/* Speed Controls: Minus, Slider, Plus */}
          <div className="autoscroll-speed-ctrl">
            <button
              type="button"
              onClick={(e) => changeSpeed(scrollSpeed - 1, e)}
              disabled={scrollSpeed <= 1}
              className="speed-stepper-btn"
              title="Kurangi Kecepatan"
              aria-label="Kurangi Kecepatan"
            >
              <Minus size={13} />
            </button>

            <div className="speed-slider-wrap">
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={scrollSpeed}
                onChange={(e) => changeSpeed(Number(e.target.value))}
                className="speed-range-slider"
                title={`Kecepatan: ${scrollSpeed}/10`}
                aria-label="Pilih Kecepatan Auto Scroll 1-10"
              />
              <span className="speed-indicator-badge">
                <Zap size={11} className="speed-zap-icon" />
                <span>{scrollSpeed}x</span>
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => changeSpeed(scrollSpeed + 1, e)}
              disabled={scrollSpeed >= 10}
              className="speed-stepper-btn"
              title="Tambah Kecepatan"
              aria-label="Tambah Kecepatan"
            >
              <Plus size={13} />
            </button>
          </div>

          {/* Close Widget */}
          <button
            type="button"
            onClick={(e) => closeAutoScroll(e)}
            className="autoscroll-close-btn"
            title="Tutup Panel Auto Scroll"
            aria-label="Tutup Auto Scroll"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 6. BOTTOM NAVBAR (Voratoon Fixed Nav) */}
      <nav className={`reader-screen_bottomNavbar__C7ceh ${!showBars ? 'reader-screen_bottomNavbarHidden__vDBrM' : ''}`}>

        <div className="reader-screen_navControls__t3_Pg">
          {/* Prev Button */}
          {prevChapter ? (
            <Link
              href={`/series/${encodeURIComponent(seriesSlug)}/chapter/${encodeURIComponent(String(prevChapter.chapterIndex ?? prevChapter.data?.index ?? '1'))}`}
              className="reader-screen_navButton__qVSiW"
            >
              <ChevronLeft size={16} />
              <span>Prev</span>
            </Link>
          ) : (
            <button className="reader-screen_navButton__qVSiW" disabled type="button">
              <ChevronLeft size={16} />
              <span>Prev</span>
            </button>
          )}

          {/* Chapter Selector Dropdown / Drawer Button */}
          <div className="reader-screen_chapterSelectorWrap__QpaDS" ref={menuRef}>
            <button
              className="reader-screen_chapterSelector__TKSmW"
              type="button"
              onClick={() => setIsChapterMenuOpen(!isChapterMenuOpen)}
            >
              <Menu size={16} />
              <span>Chapter {currentIdxStr}</span>
              <ChevronDown size={14} />
            </button>

            {/* Floating Dropdown Chapter Menu */}
            {isChapterMenuOpen && (
              <div className="reader-screen_chapterMenu__GqLZW">
                {sortedChapters.map((ch) => {
                  const idxStr = String(ch.chapterIndex ?? ch.data?.index ?? '1');
                  const isCurrent = idxStr === currentIdxStr;
                  return (
                    <button
                      key={ch.id || idxStr}
                      type="button"
                      className={isCurrent ? 'reader-screen_chapterMenuActive__qCFUK' : ''}
                      onClick={() => {
                        setIsChapterMenuOpen(false);
                        router.push(
                          `/series/${encodeURIComponent(seriesSlug)}/chapter/${encodeURIComponent(idxStr)}`
                        );
                      }}
                    >
                      Chapter {idxStr}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Next Button */}
          {nextChapter ? (
            <Link
              href={`/series/${encodeURIComponent(seriesSlug)}/chapter/${encodeURIComponent(String(nextChapter.chapterIndex ?? nextChapter.data?.index ?? '1'))}`}
              className="reader-screen_navButton__qVSiW"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </Link>
          ) : (
            <button className="reader-screen_navButton__qVSiW" disabled type="button">
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </nav>

      {/* 7. FLOATING ACTION BUTTONS: AUTO SCROLL & SCROLL TO TOP */}
      <div className="reader-screen_scrollControls__Gvjot">
        {/* Floating Auto Scroll FAB Button */}
        <button
          onClick={(e) => toggleAutoScroll(e)}
          className={`reader-screen_autoScrollFab ${isAutoScrolling ? 'is-scrolling' : ''}`}
          type="button"
          aria-label="Toggle Auto Scroll"
          title={isAutoScrolling ? `Auto Scroll Aktif (${scrollSpeed}x) - Klik untuk jeda` : 'Mulai Auto Scroll'}
        >
          {isAutoScrolling ? <Pause size={17} /> : <ChevronsDown size={19} />}
        </button>

        {/* Scroll To Top Button */}
        <button
          onClick={scrollToTop}
          className={`reader-screen_scrollButton__ys304 ${showScrollTop ? 'reader-screen_visible__77ETT' : ''}`}
          type="button"
          aria-label="Kembali ke atas"
          title="Kembali ke atas"
        >
          <ArrowUp size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* 8. PDF DOWNLOAD PROGRESS MODAL */}
      <PdfDownloadModal
        isOpen={isPdfModalOpen}
        seriesTitle={seriesData.title || 'Comic'}
        chapterIndex={currentIdxStr}
        progress={pdfProgress}
        onCancel={handleCancelPdfDownload}
      />

      {/* Embedded CSS rules matching Voratoon reader-screen exactly */}
      <style jsx global>{`
        .reader-screen_page__9kJUJ {
          --reader-bg: #000;
          --reader-surface: #121212;
          --reader-surface-raised: #181818;
          --reader-control: #2a2a2a;
          --reader-control-hover: #383838;
          --reader-border: #252525;
          --reader-border-strong: #303030;
          --reader-text: #f2f2f2;
          --reader-text-muted: #a6a6a6;
          --reader-disabled-bg: #202020;
          --reader-disabled-text: #666;
          --reader-shadow: rgba(0, 0, 0, 0.45);
          min-height: 100vh;
          overflow-x: hidden;
          color: var(--reader-text);
          background: var(--reader-bg);
          font-family: var(--font-main);
        }

        .reader-screen_topNavbar__LFG3s {
          position: fixed;
          z-index: 1000;
          top: 0;
          right: 0;
          left: 0;
          display: flex;
          height: 64px;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          border-bottom: 1px solid var(--reader-border);
          background: var(--reader-surface);
          transform: translateY(0);
          opacity: 1;
          transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease, visibility 0.28s linear;
          visibility: visible;
        }

        .reader-screen_topNavbarHidden__Hn2k1 {
          transform: translateY(-100%) !important;
          opacity: 0 !important;
          pointer-events: none !important;
          visibility: hidden !important;
        }


        .reader-screen_topLeft__iGWRc,
        .reader-screen_topActions__Q183_,
        .reader-screen_seriesBlock__XBnlN {
          display: flex;
          align-items: center;
        }

        .reader-screen_topLeft__iGWRc {
          min-width: 0;
          gap: 14px;
        }

        .reader-screen_topActions__Q183_ {
          gap: 10px;
        }

        .reader-screen_iconButton__PRiDh,
        .reader-screen_commentButton__ssLQV,
        .reader-screen_chapterSelector__TKSmW,
        .reader-screen_navButton__qVSiW {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 0;
          color: var(--reader-text);
          background: var(--reader-control);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .reader-screen_iconButton__PRiDh {
          width: 36px;
          height: 36px;
          flex: 0 0 36px;
          border-radius: 8px;
        }

        .reader-screen_iconButton__PRiDh:hover,
        .reader-screen_commentButton__ssLQV:hover,
        .reader-screen_chapterSelector__TKSmW:hover {
          background: var(--reader-control-hover);
        }

        .reader-screen_iconButtonActive__accent {
          background: rgba(255, 127, 0, 0.2) !important;
          color: #ff7f00 !important;
          border: 1px solid rgba(255, 127, 0, 0.4) !important;
        }

        :global(.text-orange-glow) {
          color: #ff7f00 !important;
          filter: drop-shadow(0 0 6px rgba(255, 127, 0, 0.6));
        }

        .reader-screen_mobileSeriesLink__ilYoA {
          display: none;
        }

        .reader-screen_seriesBlock__XBnlN {
          min-width: 0;
          gap: 12px;
        }

        .reader-screen_seriesThumbnail__c9A_t {
          width: 40px;
          height: 40px;
          flex: 0 0 40px;
          border-radius: 4px;
          object-fit: cover;
        }

        .reader-screen_seriesInfo__1P5do {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 2px;
        }

        .reader-screen_seriesTitle__UiO4t {
          overflow: hidden;
          max-width: 340px;
          color: var(--reader-text-muted);
          font-size: 12px;
          text-decoration: none;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .reader-screen_seriesTitle__UiO4t:hover {
          color: var(--reader-text);
          text-decoration: underline;
        }

        .reader-screen_seriesInfo__1P5do strong {
          font-size: 14px;
          font-weight: 600;
          color: #fff;
        }

        .reader-screen_commentButton__ssLQV {
          height: 36px;
          gap: 6px;
          padding: 0 12px;
          border-radius: 8px;
          font-size: 14px;
        }

        .reader-screen_readerContent__xm8kN {
          display: flex;
          align-items: center;
          flex-direction: column;
          padding: 64px 0 74px;
        }

        .reader-screen_chapterPage__R1m7r {
          display: block;
          width: 100%;
          max-width: 720px;
          height: auto;
          margin: 0;
          padding: 0;
          content-visibility: auto;
          contain-intrinsic-size: 800px;
        }

        .reader-screen_inlineChapterArea__GI5ef {
          display: flex;
          width: min(100% - 32px, 900px);
          flex-direction: column;
          gap: 24px;
          margin: 40px auto 24px;
          padding-bottom: 40px;
        }

        .reader-screen_inlineChapterNavigation__kcdGb {
          display: grid;
          gap: 12px;
          grid-template-columns: 1fr 1fr;
        }

        .reader-screen_inlineNavButton__q017Z {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 46px;
          padding: 10px 16px;
          border-radius: 8px;
          color: #fff;
          background: #ff7f00;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          transition: background 0.2s ease;
        }

        .reader-screen_inlineNavButton__q017Z:hover {
          background: #e65c00;
        }

        .reader-screen_inlineNavButton__q017Z.reader-screen_disabled___0Ohr {
          border-color: var(--reader-border);
          color: var(--reader-disabled-text);
          background: var(--reader-disabled-bg);
          cursor: not-allowed;
        }

        .reader-screen_bottomNavbar__C7ceh {
          position: fixed;
          z-index: 1000;
          right: 0;
          bottom: 0;
          left: 0;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 20px;
          border-top: 1px solid var(--reader-border);
          background: var(--reader-surface);
          transform: translateY(0);
          opacity: 1;
          transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease, visibility 0.28s linear;
          visibility: visible;
        }

        .reader-screen_bottomNavbarHidden__vDBrM {
          transform: translateY(100%) !important;
          opacity: 0 !important;
          pointer-events: none !important;
          visibility: hidden !important;
        }


        .reader-screen_navControls__t3_Pg {
          width: 100%;
          max-width: 720px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .reader-screen_chapterSelector__TKSmW,
        .reader-screen_navButton__qVSiW {
          gap: 8px;
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
        }

        .reader-screen_navButton__qVSiW {
          background: #ff7f00;
          color: #fff;
          text-decoration: none;
        }

        .reader-screen_navButton__qVSiW:hover {
          background: #e65c00;
        }

        .reader-screen_navButton__qVSiW:disabled {
          color: var(--reader-disabled-text);
          background: var(--reader-disabled-bg);
          cursor: not-allowed;
        }

        .reader-screen_chapterSelectorWrap__QpaDS {
          position: relative;
        }

        .reader-screen_chapterMenu__GqLZW {
          position: absolute;
          right: 50%;
          bottom: calc(100% + 10px);
          display: flex;
          width: 220px;
          max-height: 280px;
          flex-direction: column;
          overflow-y: auto;
          border: 1px solid var(--reader-border-strong);
          border-radius: 10px;
          background: var(--reader-surface-raised);
          box-shadow: 0 12px 30px var(--reader-shadow);
          transform: translateX(50%);
          z-index: 1050;
        }

        .reader-screen_chapterMenu__GqLZW button {
          padding: 11px 14px;
          border: 0;
          border-bottom: 1px solid var(--reader-border);
          color: var(--reader-text);
          background: transparent;
          text-align: left;
          cursor: pointer;
          font-weight: 600;
          font-size: 13px;
        }

        .reader-screen_chapterMenu__GqLZW .reader-screen_chapterMenuActive__qCFUK,
        .reader-screen_chapterMenu__GqLZW button:hover {
          color: #fff;
          background: #ff7f00;
        }

        /* Floating Controls: Auto Scroll FAB & Scroll To Top */
        .reader-screen_scrollControls__Gvjot {
          position: fixed;
          z-index: 1001;
          right: 20px;
          bottom: 84px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .reader-screen_autoScrollFab {
          display: flex;
          width: 44px;
          height: 44px;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255, 127, 0, 0.4);
          border-radius: 50%;
          color: #fff;
          background: rgba(24, 24, 24, 0.9);
          backdrop-filter: blur(12px);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .reader-screen_autoScrollFab:hover {
          background: #ff7f00;
          border-color: #ff7f00;
          transform: scale(1.08);
          box-shadow: 0 6px 20px rgba(255, 127, 0, 0.5);
        }

        .reader-screen_autoScrollFab.is-scrolling {
          background: #ff7f00;
          border-color: #ff7f00;
          box-shadow: 0 0 16px rgba(255, 127, 0, 0.6);
          animation: pulse-border 2s infinite;
        }

        @keyframes pulse-border {
          0%, 100% { box-shadow: 0 0 12px rgba(255, 127, 0, 0.6); }
          50% { box-shadow: 0 0 22px rgba(255, 127, 0, 0.9); }
        }

        .reader-screen_scrollButton__ys304 {
          display: none;
          width: 44px;
          height: 44px;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 50%;
          color: #fff;
          background: #ff7f00;
          box-shadow: 0 4px 15px rgba(255, 127, 0, 0.4);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .reader-screen_scrollButton__ys304:hover {
          background: #e65c00;
          transform: translateY(-2px);
        }

        .reader-screen_scrollButton__ys304.reader-screen_visible__77ETT {
          display: flex;
        }

        /* FLOATING AUTO SCROLL CONTROLLER PANEL */
        .reader-autoscroll-panel {
          position: fixed;
          z-index: 1002;
          bottom: 84px;
          right: 76px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 14px;
          border-radius: 9999px;
          background: rgba(18, 18, 18, 0.94);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 127, 0, 0.35);
          box-shadow: 0 10px 32px rgba(0, 0, 0, 0.65), 0 0 15px rgba(255, 127, 0, 0.15);
          animation: slideUpFade 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          user-select: none;
        }

        @keyframes slideUpFade {
          from {
            opacity: 0;
            transform: translateY(12px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .autoscroll-toggle-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 0;
          background: #ff7f00;
          color: #fff;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .autoscroll-toggle-btn:hover {
          background: #ff9933;
          transform: scale(1.06);
        }

        .autoscroll-toggle-btn.is-playing {
          background: #10b981;
          box-shadow: 0 0 12px rgba(16, 185, 129, 0.5);
        }

        :global(.play-icon-offset) {
          transform: translateX(1px);
        }

        .autoscroll-speed-ctrl {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .speed-stepper-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 1px solid var(--reader-border-strong, #303030);
          background: var(--reader-control, #2a2a2a);
          color: var(--reader-text, #f2f2f2);
          cursor: pointer;
          transition: all 0.15s ease;
          flex-shrink: 0;
        }

        .speed-stepper-btn:hover:not(:disabled) {
          border-color: #ff7f00;
          color: #ff7f00;
          background: rgba(255, 127, 0, 0.12);
        }

        .speed-stepper-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        .speed-slider-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .speed-range-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 90px;
          height: 5px;
          border-radius: 9999px;
          background: #333;
          outline: none;
          cursor: pointer;
          transition: background 0.2s;
        }

        .speed-range-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          background: #ff7f00;
          cursor: pointer;
          box-shadow: 0 0 8px rgba(255, 127, 0, 0.6);
          transition: transform 0.15s ease;
        }

        .speed-range-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }

        .speed-indicator-badge {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 2px 8px;
          border-radius: 9999px;
          background: rgba(255, 127, 0, 0.15);
          border: 1px solid rgba(255, 127, 0, 0.3);
          color: #ff9933;
          font-size: 0.76rem;
          font-weight: 800;
          min-width: 38px;
          justify-content: center;
        }

        :global(.speed-zap-icon) {
          color: #ff7f00;
        }

        .autoscroll-close-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 0;
          background: rgba(255, 255, 255, 0.08);
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .autoscroll-close-btn:hover {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        @media (max-width: 768px) {
          .reader-screen_topNavbar__LFG3s {
            height: 52px;
            padding: 0 10px;
          }
          .reader-screen_readerContent__xm8kN {
            padding-top: 52px;
          }
          .reader-screen_topLeft__iGWRc {
            gap: 6px;
          }
          .reader-screen_topActions__Q183_ {
            gap: 5px;
          }
          .reader-screen_iconButton__PRiDh {
            width: 32px;
            height: 32px;
            flex: 0 0 32px;
            border-radius: 6px;
          }
          .reader-screen_seriesBlock__XBnlN {
            display: none !important;
          }
          .reader-screen_mobileSeriesLink__ilYoA {
            display: inline-flex;
          }
          .reader-screen_commentButton__ssLQV {
            width: 32px;
            height: 32px;
            flex: 0 0 32px;
            padding: 0;
            border-radius: 6px;
            gap: 0;
          }
          .reader-screen_commentButton__ssLQV span,
          .reader-screen_navButton__qVSiW span {
            display: none;
          }
          .reader-comments-wrapper {
            padding: 16px 12px !important;
            border-radius: 10px !important;
          }
          .reader-screen_scrollControls__Gvjot {
            right: 14px;
            bottom: 76px;
          }
          .reader-autoscroll-panel {
            right: auto;
            left: 50%;
            transform: translateX(-50%);
            bottom: 76px;
            width: calc(100% - 28px);
            max-width: 360px;
            justify-content: space-between;
            padding: 8px 12px;
          }
          .speed-range-slider {
            width: 75px;
          }
        }
      `}</style>
    </div>
  );
}
