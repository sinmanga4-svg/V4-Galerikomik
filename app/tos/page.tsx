'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function TosPage() {
  return (
    <div className="legal-page-container">
      <div className="legal-page-content">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="legal-header">
          <div className="legal-icon-wrap">
            <FileText size={28} color="#ff7f00" />
          </div>
          <h1>Terms of Usage (Ketentuan Penggunaan)</h1>
          <p className="last-updated">Terakhir diperbarui: 8 Oktober 2026</p>
        </div>

        <div className="legal-body">
          <section className="legal-section">
            <h2>1. Penerimaan Ketentuan</h2>
            <p>
              Dengan mengakses dan menggunakan situs web <strong>GaleriKomik</strong> (galerikomik.cyou), Anda menyatakan telah membaca, memahami, dan menyetujui untuk terikat oleh seluruh Ketentuan Penggunaan ini. Jika Anda tidak menyetujui ketentuan ini, Anda disarankan untuk tidak melanjutkan penggunaan situs.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Penggunaan Layanan</h2>
            <p>
              GaleriKomik disediakan khusus untuk tujuan hiburan pribadi non-komersial. Pengguna dilarang untuk:
            </p>
            <ul>
              <li>Menggunakan bot, crawler, atau skrip otomatis untuk scraping massal tanpa izin tertulis.</li>
              <li>Melakukan tindakan yang merusak, membebani secara berlebihan, atau mengganggu stabilitas server GaleriKomik (misalnya serangan DDoS atau flooding request).</li>
              <li>Menyalahgunakan konten untuk kepentingan komersial tanpa izin sah dari pemegang hak cipta asli.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>3. Konten Pihak Ketiga & Tautan Eksternal</h2>
            <p>
              GaleriKomik menyediakan antarmuka pembaca untuk materi komik yang diindeks dari pihak ketiga di internet. Kami tidak memiliki kendali atas server pihak ketiga tersebut dan tidak bertanggung jawab atas isi, ketersediaan, atau kebijakan privasi dari situs web pihak ketiga.
            </p>
          </section>

          <section className="legal-section">
            <h2>4. Batasan Tanggung Jawab</h2>
            <p>
              Layanan ini disediakan atas dasar <em>&ldquo;sebagaimana adanya&rdquo; (as is)</em> dan <em>&ldquo;sebagaimana tersedia&rdquo; (as available)</em> tanpa jaminan apa pun, baik tersurat maupun tersirat. GaleriKomik tidak bertanggung jawab atas kerugian langsung maupun tidak langsung yang timbul dari penggunaan atau ketidakmampuan menggunakan situs web ini.
            </p>
          </section>

          <section className="legal-section">
            <h2>5. Perubahan Ketentuan</h2>
            <p>
              Kami berhak untuk mengubah, memperbarui, atau memodifikasi Ketentuan Penggunaan ini sewaktu-waktu tanpa pemberitahuan sebelumnya. Penggunaan berkelanjutan atas situs setelah perubahan tersebut merupakan bentuk persetujuan Anda terhadap ketentuan yang baru.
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
