'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, ArrowLeft } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="legal-page-container">
      <div className="legal-page-content">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="legal-header">
          <div className="legal-icon-wrap">
            <Lock size={28} color="#ff7f00" />
          </div>
          <h1>Privacy Policy (Kebijakan Privasi)</h1>
          <p className="last-updated">Terakhir diperbarui: 8 Oktober 2026</p>
        </div>

        <div className="legal-body">
          <section className="legal-section">
            <h2>1. Komitmen Privasi</h2>
            <p>
              Privasi pengunjung <strong>GaleriKomik</strong> (galerikomik.cyou) adalah prioritas utama kami. Halaman Kebijakan Privasi ini menjelaskan jenis informasi yang kami kumpulkan dan bagaimana kami mengelolanya.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Informasi yang Disimpan Secara Lokal (Client Storage)</h2>
            <p>
              GaleriKomik beroperasi sebagai platform pembaca murni yang mengutamakan privasi tanpa sistem registrasi wajib. Data personal pembaca seperti:
            </p>
            <ul>
              <li><strong>Riwayat Baca (History)</strong>: Disimpan secara lokal di browser perangkat Anda melalui <code>localStorage</code>.</li>
              <li><strong>Daftar Bookmark Komik</strong>: Disimpan secara eksklusif di perangkat lokal Anda.</li>
              <li><strong>Preferensi Tema (Dark/Light Mode)</strong>: Disimpan secara lokal di browser Anda.</li>
            </ul>
            <p>
              Data-data lokal ini tidak diunggah atau dijual ke server pihak ketiga mana pun dan dapat dihapus kapan saja dengan membersihkan cache browser Anda.
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Log File & Data Analitik Standar</h2>
            <p>
              Seperti kebanyakan situs web standar, server kami secara otomatis mencatat berkas log kunjungan saat Anda mengakses situs. Informasi ini meliputi alamat protokol internet (IP), jenis peramban (browser), penyedia layanan internet (ISP), stempel tanggal/waktu, dan halaman perujuk. Informasi ini digunakan murni untuk keperluan analisis lalu lintas server, pemeliharaan keamanan, dan pencegahan serangan DDoS.
            </p>
          </section>

          <section className="legal-section">
            <h2>4. Cookie & Iklan Pihak Ketiga</h2>
            <p>
              Kami dapat menggunakan cookie sesi sederhana untuk mengingat preferensi tampilan Anda. Pihak ketiga penyedia analitik (seperti Histats atau Cloudflare) juga dapat menggunakan cookie untuk mengukur statistik agregat lalu lintas pengunjung secara anonim.
            </p>
          </section>

          <section className="legal-section">
            <h2>5. Persetujuan</h2>
            <p>
              Dengan terus menggunakan situs web GaleriKomik, Anda dengan ini menyetujui Kebijakan Privasi kami dan menyepakati ketentuan yang tercantum di dalamnya.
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
