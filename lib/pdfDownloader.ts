import { jsPDF } from 'jspdf';

export interface DownloadProgress {
  current: number;
  total: number;
  percent: number;
  phase: 'preparing' | 'fetching' | 'building' | 'saving' | 'done' | 'error';
  errorMsg?: string;
}

/**
 * Loads an image from a URL, converting it to an HTMLImageElement.
 * Automatically falls back to internal proxy if CORS is encountered.
 */
async function fetchImageElement(url: string, signal?: AbortSignal): Promise<HTMLImageElement> {
  let blob: Blob | null = null;

  try {
    const res = await fetch(url, { signal, mode: 'cors' });
    if (res.ok) {
      blob = await res.blob();
    }
  } catch {
    // CORS or direct fetch error, fallback to proxy
  }

  if (!blob) {
    const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(url)}`;
    const proxyRes = await fetch(proxyUrl, { signal });
    if (!proxyRes.ok) {
      throw new Error(`Gagal mengunduh gambar (Status ${proxyRes.status})`);
    }
    blob = await proxyRes.blob();
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(blob!);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal memproses format gambar'));
    };

    img.src = objectUrl;
  });
}

/**
 * Converts an HTMLImageElement to a JPEG Data URL via Canvas for optimal jsPDF compatibility and compression.
 */
function imageToJpegDataUrl(
  img: HTMLImageElement,
  quality = 0.85
): { dataUrl: string; width: number; height: number } {
  const width = img.naturalWidth || img.width || 720;
  const height = img.naturalHeight || img.height || 1200;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  return { dataUrl, width, height };
}

/**
 * Downloads all pure chapter images (no watermarks) and generates a formatted PDF.
 * Filename format: [voratoon.web.id] - {Nama Komik} - Chapter {Chapter}.pdf
 */
export async function downloadChapterAsPDF({
  seriesTitle,
  chapterIndex,
  imageUrls,
  onProgress,
  signal,
}: {
  seriesTitle: string;
  chapterIndex: string | number;
  imageUrls: string[];
  onProgress?: (progress: DownloadProgress) => void;
  signal?: AbortSignal;
}): Promise<void> {
  if (!imageUrls || imageUrls.length === 0) {
    throw new Error('Tidak ada gambar yang ditemukan untuk chapter ini.');
  }

  const total = imageUrls.length;
  onProgress?.({
    current: 0,
    total,
    percent: 0,
    phase: 'preparing',
  });

  let pdf: jsPDF | null = null;

  for (let i = 0; i < total; i++) {
    if (signal?.aborted) {
      throw new Error('Unduhan dibatalkan oleh pengguna.');
    }

    onProgress?.({
      current: i + 1,
      total,
      percent: Math.round(((i + 0.5) / total) * 100),
      phase: 'fetching',
    });

    const url = imageUrls[i];
    const imgElement = await fetchImageElement(url, signal);
    const { dataUrl, width, height } = imageToJpegDataUrl(imgElement, 0.85);

    const orientation = width > height ? 'l' : 'p';

    if (i === 0) {
      pdf = new jsPDF({
        orientation,
        unit: 'px',
        format: [width, height],
        compress: true,
        hotfixes: ['px_scaling'],
      });
    } else {
      pdf!.addPage([width, height], orientation);
    }

    onProgress?.({
      current: i + 1,
      total,
      percent: Math.round(((i + 1) / total) * 100),
      phase: 'building',
    });

    pdf!.addImage(dataUrl, 'JPEG', 0, 0, width, height, undefined, 'FAST');
  }

  if (!pdf) {
    throw new Error('Gagal menginisialisasi dokumen PDF.');
  }

  onProgress?.({
    current: total,
    total,
    percent: 100,
    phase: 'saving',
  });

  // Filename format: [voratoon.web.id] - {Nama Komik} - Chapter {Chapter}.pdf
  const cleanTitle = seriesTitle.replace(/[\\/:*?"<>|]/g, '').trim();
  const filename = `[voratoon.web.id] - ${cleanTitle || 'Comic'} - Chapter ${chapterIndex}.pdf`;

  pdf.save(filename);

  onProgress?.({
    current: total,
    total,
    percent: 100,
    phase: 'done',
  });
}
