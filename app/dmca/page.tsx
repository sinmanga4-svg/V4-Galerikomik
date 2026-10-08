'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft, Mail, AlertCircle } from 'lucide-react';

export default function DmcaPage() {
  return (
    <div className="legal-page-container">
      <div className="legal-page-content">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="legal-header">
          <div className="legal-icon-wrap">
            <ShieldCheck size={28} color="#ff7f00" />
          </div>
          <h1>Digital Millennium Copyright Act (DMCA)</h1>
          <p className="last-updated">Terakhir diperbarui: 8 Oktober 2026</p>
        </div>

        <div className="legal-body">
          <section className="legal-section">
            <h2>1. Penafian Hak Cipta (Disclaimer)</h2>
            <p>
              <strong>GaleriKomik</strong> (galerikomik.cyou) adalah platform direktori dan pembaca komik daring gratis. Kami menghormati hak kekayaan intelektual orang lain dan mematuhi Digital Millennium Copyright Act (DMCA).
            </p>
            <p>
              Semua materi komik, manga, manhwa, manhua, nama karakter, dan ilustrasi yang ditampilkan di situs ini adalah hak cipta dan merek dagang dari masing-masing pemilik, kreator, dan penerbit aslinya. GaleriKomik tidak menyimpan konten yang dilindungi hak cipta di server hosting milik kami sendiri; semua konten bersumber dari pihak ketiga yang dapat diakses secara publik di internet.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Prosedur Pemberitahuan Pelanggaran DMCA</h2>
            <p>
              Jika Anda adalah pemilik hak cipta atau agen resmi yang ditunjuk dan meyakini bahwa karya Anda telah digunakan atau ditampilkan di GaleriKomik dengan cara yang melanggar hak cipta, silakan kirimkan pemberitahuan resmi tertulis dengan menyertakan informasi berikut:
            </p>
            <ul>
              <li>Identitas resmi pemilik hak cipta atau tanda tangan elektronik/fisik orang yang berwenang bertindak atas nama pemilik hak cipta.</li>
              <li>Deskripsi jelas mengenai karya berhak cipta yang diklaim telah dilanggar.</li>
              <li>URL / tautan spesifik di situs kami yang memuat konten yang diduga melanggar.</li>
              <li>Informasi kontak yang memadai (alamat email, nomor telepon, atau alamat resmi).</li>
              <li>Pernyataan dengan itikad baik bahwa penggunaan materi tersebut tidak diizinkan oleh pemilik hak cipta, agennya, atau hukum.</li>
              <li>Pernyataan bahwa informasi dalam pemberitahuan adalah akurat dan di bawah ancaman hukuman sumpah palsu bahwa pihak yang mengajukan klaim berwenang bertindak.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>3. Hubungi Agen DMCA Kami</h2>
            <div className="contact-box">
              <Mail size={20} color="#ff7f00" />
              <div>
                <p className="contact-label">Kirimkan pemberitahuan DMCA ke:</p>
                <a href="mailto:dmca@galerikomik.cyou" className="contact-email">
                  dmca@galerikomik.cyou
                </a>
              </div>
            </div>
            <p className="note-text">
              <AlertCircle size={15} color="#fbbf24" style={{ display: 'inline', marginRight: '4px' }} />
              Kami akan memproses dan menghapus tautan atau konten yang melanggar dalam kurun waktu 1x24 hingga 2x24 jam kerja setelah verifikasi kepemilikan.
            </p>
          </section>
        </div>
      </div>

      <style jsx>{`
        .legal-page-container {
          min-height: 80vh;
          padding: 32px 16px 64px;
          background: var(--app-bg, #0a0e17);
          color: var(--app-text, #f1f5f9);
        }

        .legal-page-content {
          max-width: 820px;
          margin: 0 auto;
          background: var(--app-surface, #0f172a);
          border: 1px solid var(--app-border, rgba(255, 255, 255, 0.08));
          border-radius: 16px;
          padding: 36px 32px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
        }

        :global(html[data-theme='light']) .legal-page-container {
          background: #f8fafc;
          color: #0f172a;
        }

        :global(html[data-theme='light']) .legal-page-content {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.85rem;
          color: var(--app-text-muted, #94a3b8);
          text-decoration: none;
          margin-bottom: 24px;
          transition: color 0.15s ease;
        }

        .back-link:hover {
          color: #ff7f00;
        }

        .legal-header {
          border-bottom: 1px solid var(--app-border, rgba(255, 255, 255, 0.08));
          padding-bottom: 20px;
          margin-bottom: 28px;
        }

        .legal-icon-wrap {
          display: inline-flex;
          padding: 10px;
          background: rgba(255, 127, 0, 0.15);
          border-radius: 12px;
          margin-bottom: 12px;
        }

        .legal-header h1 {
          font-size: 1.6rem;
          font-weight: 800;
          margin: 0 0 6px;
          color: var(--app-text, #f1f5f9);
        }

        :global(html[data-theme='light']) .legal-header h1 {
          color: #0f172a;
        }

        .last-updated {
          font-size: 0.82rem;
          color: var(--app-text-muted, #94a3b8);
          margin: 0;
        }

        .legal-body {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .legal-section h2 {
          font-size: 1.15rem;
          font-weight: 700;
          color: #ff7f00;
          margin: 0 0 12px;
        }

        .legal-section p {
          font-size: 0.92rem;
          line-height: 1.7;
          color: var(--app-text-muted, #cbd5e1);
          margin: 0 0 12px;
        }

        :global(html[data-theme='light']) .legal-section p {
          color: #475569;
        }

        .legal-section ul {
          margin: 0;
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: var(--app-text-muted, #cbd5e1);
          font-size: 0.9rem;
          line-height: 1.6;
        }

        :global(html[data-theme='light']) .legal-section ul {
          color: #475569;
        }

        .contact-box {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 18px;
          background: rgba(255, 127, 0, 0.08);
          border: 1px solid rgba(255, 127, 0, 0.25);
          border-radius: 10px;
          margin: 14px 0;
        }

        .contact-label {
          font-size: 0.8rem;
          color: var(--app-text-muted, #94a3b8);
          margin: 0 0 2px;
        }

        .contact-email {
          font-size: 0.95rem;
          font-weight: 700;
          color: #ff7f00;
          text-decoration: none;
        }

        .note-text {
          font-size: 0.84rem !important;
          color: #94a3b8 !important;
        }

        @media (max-width: 640px) {
          .legal-page-content {
            padding: 24px 18px;
          }

          .legal-header h1 {
            font-size: 1.3rem;
          }
        }
      `}</style>
    </div>
  );
}
