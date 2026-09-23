'use client';

import React from 'react';
import { AlertTriangle, ShieldAlert, Zap, X, ShieldX } from 'lucide-react';

interface RateLimitModalProps {
  isOpen: boolean;
  warningCount: number;
  isBanned: boolean;
  onClose: () => void;
  retryAfterSeconds?: number;
}

export default function RateLimitModal({
  isOpen,
  warningCount,
  isBanned,
  onClose,
  retryAfterSeconds = 60,
}: RateLimitModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-gray-900 border border-orange-500/40 rounded-2xl shadow-2xl overflow-hidden text-white p-6 sm:p-8 transform animate-scaleUp">
        
        {/* Background Ambient Glow */}
        <div className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none ${isBanned ? 'bg-red-600' : 'bg-orange-500'}`} />
        <div className={`absolute -bottom-24 -left-24 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none ${isBanned ? 'bg-red-700' : 'bg-amber-600'}`} />

        {/* Close Button (Disabled if Banned) */}
        {!isBanned && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header Icon & Title */}
        <div className="flex flex-col items-center text-center space-y-3 mb-6">
          <div className={`p-4 rounded-full border ${isBanned ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-orange-500/20 border-orange-500 text-orange-400'}`}>
            {isBanned ? <ShieldX className="w-10 h-10 animate-pulse" /> : <AlertTriangle className="w-10 h-10 animate-bounce" />}
          </div>
          
          <h2 className="text-xl sm:text-2xl font-black tracking-wide uppercase">
            {isBanned ? '🚫 AKSES DIBLOKIR PERMANEN' : '⚠️ PERINGATAN RATE LIMIT'}
          </h2>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-sm font-semibold">
            <span>Rate Limit: <strong>30 Request per menit</strong></span>
          </div>
        </div>

        {/* Warning Indicator (Strikes) */}
        <div className="mb-6 p-4 rounded-xl bg-gray-800/80 border border-gray-700/60">
          <div className="flex justify-between items-center mb-2 text-xs uppercase font-bold tracking-wider text-gray-300">
            <span>Status Pelanggaran</span>
            <span className={isBanned ? 'text-red-400' : 'text-orange-400'}>
              {isBanned ? 'BAN PERMANEN' : `Peringatan ${Math.min(warningCount, 3)} / 3`}
            </span>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((strike) => {
              const isTriggered = warningCount >= strike;
              return (
                <div
                  key={strike}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    isBanned
                      ? 'bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.8)]'
                      : isTriggered
                      ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]'
                      : 'bg-gray-700'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Message Content */}
        <div className="space-y-4 text-sm sm:text-base text-gray-200 leading-relaxed mb-6">
          <p className="bg-red-950/40 border border-red-500/30 p-3 rounded-lg text-red-200 text-sm">
            <strong>Pelanggaran:</strong> Jika Anda melewati batas, Anda akan mendapatkan <strong>3 kali peringatan</strong> sebelum <strong>BAN PERMANEN</strong>.
          </p>

          <div className="flex items-start gap-2.5 text-amber-300 font-medium text-sm">
            <Zap className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-400" />
            <span>Gunakan API dengan bijak dan jangan spamming!</span>
          </div>

          <div className="flex items-start gap-2.5 text-gray-300 text-xs sm:text-sm bg-gray-800/50 p-3 rounded-lg border border-gray-700/50">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-400" />
            <span>
              <strong>Tujuan Rate Limit:</strong> Melindungi server dari serangan Hama DDoS dan aktivitas spammer yang dapat mengganggu layanan untuk pengguna lain.
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-6">
          {isBanned ? (
            <div className="w-full text-center py-3 bg-red-600/30 border border-red-500/50 rounded-xl text-red-300 font-bold text-sm">
              Sistem telah mengunci perangkat ini. Silakan hubungi admin jika ini adalah kekeliruan.
            </div>
          ) : (
            <button
              onClick={onClose}
              className="w-full py-3 px-6 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-black font-extrabold rounded-xl shadow-lg hover:shadow-orange-500/25 transition-all transform active:scale-[0.98]"
            >
              Saya Mengerti & Lanjutkan ({retryAfterSeconds}s)
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
