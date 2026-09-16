'use client';

import React from 'react';
import { FileDown, CheckCircle2, AlertCircle, Loader2, X } from 'lucide-react';
import { DownloadProgress } from '@/lib/pdfDownloader';

interface PdfDownloadModalProps {
  isOpen: boolean;
  seriesTitle: string;
  chapterIndex: string | number;
  progress: DownloadProgress | null;
  onCancel: () => void;
}

export default function PdfDownloadModal({
  isOpen,
  seriesTitle,
  chapterIndex,
  progress,
  onCancel,
}: PdfDownloadModalProps) {
  if (!isOpen) return null;

  const isDone = progress?.phase === 'done';
  const isError = progress?.phase === 'error';
  const percent = progress?.percent ?? 0;

  const getPhaseText = () => {
    switch (progress?.phase) {
      case 'preparing':
        return 'Menyiapkan dokumen PDF...';
      case 'fetching':
        return `Mengunduh halaman ${progress.current} dari ${progress.total}...`;
      case 'building':
        return `Menyusun halaman ${progress.current} ke dalam PDF...`;
      case 'saving':
        return 'Menyimpan & mengunduh file PDF ke perangkat...';
      case 'done':
        return 'Berhasil diunduh! File PDF siap dibaca offline.';
      case 'error':
        return progress.errorMsg || 'Terjadi kesalahan saat mengunduh PDF.';
      default:
        return 'Memproses unduhan...';
    }
  };

  return (
    <div className="pdf-modal-overlay" onClick={isDone || isError ? onCancel : undefined}>
      <div className="pdf-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="pdf-modal-header">
          <div className="pdf-modal-icon-badge">
            {isDone ? (
              <CheckCircle2 size={22} className="text-emerald-400" />
            ) : isError ? (
              <AlertCircle size={22} className="text-rose-400" />
            ) : (
              <FileDown size={22} className="text-orange-400 animate-pulse" />
            )}
          </div>
          <div className="pdf-modal-titles">
            <h3 className="pdf-modal-title">Download Chapter PDF</h3>
            <p className="pdf-modal-subtitle">
              {seriesTitle} &bull; <strong>Chapter {chapterIndex}</strong>
            </p>
          </div>
          {(isDone || isError) && (
            <button
              type="button"
              className="pdf-modal-close-btn"
              onClick={onCancel}
              aria-label="Tutup"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Body Progress */}
        <div className="pdf-modal-body">
          <div className="pdf-progress-track">
            <div
              className={`pdf-progress-bar ${isDone ? 'is-done' : isError ? 'is-error' : ''}`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="pdf-progress-meta">
            <span className="pdf-progress-status">
              {!isDone && !isError && (
                <Loader2 size={14} className="pdf-spinner" />
              )}
              {getPhaseText()}
            </span>
            <span className="pdf-progress-pct">{percent}%</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pdf-modal-footer">
          {!isDone && !isError ? (
            <button
              type="button"
              className="pdf-cancel-btn"
              onClick={onCancel}
            >
              Batalkan
            </button>
          ) : isDone ? (
            <button
              type="button"
              className="pdf-done-btn"
              onClick={onCancel}
            >
              Selesai
            </button>
          ) : (
            <button
              type="button"
              className="pdf-retry-btn"
              onClick={onCancel}
            >
              Tutup
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        .pdf-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(8px);
          animation: fadeIn 0.2s ease-out;
        }

        .pdf-modal-card {
          width: 100%;
          max-width: 440px;
          border-radius: 16px;
          background: #141414;
          border: 1px solid rgba(255, 127, 0, 0.25);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7), 0 0 25px rgba(255, 127, 0, 0.1);
          padding: 22px;
          color: #f3f4f6;
          animation: scaleUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.94); }
          to { opacity: 1; transform: scale(1); }
        }

        .pdf-modal-header {
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          margin-bottom: 18px;
        }

        .pdf-modal-icon-badge {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: rgba(255, 127, 0, 0.12);
          border: 1px solid rgba(255, 127, 0, 0.3);
          flex-shrink: 0;
        }

        .pdf-modal-titles {
          min-width: 0;
          flex: 1;
        }

        .pdf-modal-title {
          font-size: 1rem;
          font-weight: 700;
          color: #fff;
          margin: 0 0 2px;
        }

        .pdf-modal-subtitle {
          font-size: 0.8rem;
          color: #9ca3af;
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .pdf-modal-subtitle strong {
          color: #ff9933;
        }

        .pdf-modal-close-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: 0;
          background: rgba(255, 255, 255, 0.08);
          color: #9ca3af;
          cursor: pointer;
          transition: all 0.2s;
        }

        .pdf-modal-close-btn:hover {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .pdf-modal-body {
          margin-bottom: 20px;
        }

        .pdf-progress-track {
          width: 100%;
          height: 8px;
          border-radius: 9999px;
          background: #262626;
          overflow: hidden;
          margin-bottom: 10px;
        }

        .pdf-progress-bar {
          height: 100%;
          border-radius: 9999px;
          background: linear-gradient(90deg, #ff7f00, #ffa040);
          box-shadow: 0 0 12px rgba(255, 127, 0, 0.6);
          transition: width 0.25s ease;
        }

        .pdf-progress-bar.is-done {
          background: linear-gradient(90deg, #10b981, #34d399);
          box-shadow: 0 0 12px rgba(16, 185, 129, 0.6);
        }

        .pdf-progress-bar.is-error {
          background: #ef4444;
          box-shadow: 0 0 12px rgba(239, 68, 68, 0.6);
        }

        .pdf-progress-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.82rem;
        }

        .pdf-progress-status {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #d1d5db;
        }

        .pdf-spinner {
          animation: spin 1s linear infinite;
          color: #ff7f00;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .pdf-progress-pct {
          font-weight: 700;
          color: #ff9933;
          font-variant-numeric: tabular-nums;
        }

        .pdf-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .pdf-cancel-btn {
          padding: 8px 16px;
          border-radius: 8px;
          border: 1px solid #333;
          background: #222;
          color: #e5e7eb;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .pdf-cancel-btn:hover {
          background: #2e2e2e;
          border-color: #444;
        }

        .pdf-done-btn {
          padding: 8px 20px;
          border-radius: 8px;
          border: 0;
          background: #10b981;
          color: #fff;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
        }

        .pdf-done-btn:hover {
          background: #059669;
          transform: translateY(-1px);
        }

        .pdf-retry-btn {
          padding: 8px 16px;
          border-radius: 8px;
          border: 0;
          background: #ef4444;
          color: #fff;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
