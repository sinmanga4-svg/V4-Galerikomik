'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, MessageSquare, Send, Globe, HelpCircle } from 'lucide-react';

export default function ContactUsPage() {
  return (
    <div className="legal-page-container">
      <div className="legal-page-content">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="legal-header">
          <div className="legal-icon-wrap">
            <MessageSquare size={28} color="#ff7f00" />
          </div>
          <h1>Contact Us (Hubungi Kami)</h1>
          <p className="last-updated">Kami siap mendengarkan saran dan masukan Anda</p>
        </div>

        <div className="legal-body">
          <section className="legal-section">
            <h2>1. Layanan Kontak & Dukungan</h2>
            <p>
              Punya pertanyaan seputar website, menemukan chapter yang bermasalah, atau ingin memberikan saran dan rekomendasi komik baru? Anda dapat menghubungi tim <strong>GaleriKomik</strong> melalui alamat surel resmi kami:
            </p>

            <div className="contact-card-grid">
              <div className="contact-info-card">
                <div className="card-icon-bubble">
                  <Mail size={22} color="#ff7f00" />
                </div>
                <h3>Pertanyaan Umum & Saran</h3>
                <p>Kirimkan feedback atau pertanyaan seputar fitur situs.</p>
                <a href="mailto:support@galerikomik.cyou" className="card-link">
                  support@galerikomik.cyou
                </a>
              </div>

              <div className="contact-info-card">
                <div className="card-icon-bubble">
                  <Send size={22} color="#ff7f00" />
                </div>
                <h3>Laporan Hak Cipta & DMCA</h3>
                <p>Khusus untuk klaim hak cipta dan pemberitahuan penghapusan konten.</p>
                <a href="mailto:dmca@galerikomik.cyou" className="card-link">
                  dmca@galerikomik.cyou
                </a>
              </div>
            </div>
          </section>

          <section className="legal-section">
            <h2>2. FAQ Cepat</h2>
            <div className="faq-list">
              <div className="faq-item">
                <h4><HelpCircle size={16} color="#ff7f00" /> Mengapa gambar chapter tidak muncul?</h4>
                <p>Coba refresh halaman atau matikan ekstensi pemblokir skrip. Jika masih terkendala, kemungkinan server upstream sedang sibuk sementara waktu.</p>
              </div>

              <div className="faq-item">
                <h4><HelpCircle size={16} color="#ff7f00" /> Apakah membaca komik di GaleriKomik berbayar?</h4>
                <p>Semua komik di GaleriKomik dapat dibaca secara 100% gratis tanpa perlu registrasi atau berlangganan akun.</p>
              </div>
            </div>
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
          margin: 0 0 14px;
        }

        .legal-section p {
          font-size: 0.92rem;
          line-height: 1.7;
          color: var(--app-text-muted, #cbd5e1);
          margin: 0 0 16px;
        }

        :global(html[data-theme='light']) .legal-section p {
          color: #475569;
        }

        .contact-card-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 16px;
          margin: 16px 0;
        }

        .contact-info-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--app-border, rgba(255, 255, 255, 0.08));
          border-radius: 12px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }

        :global(html[data-theme='light']) .contact-info-card {
          background: #f8fafc;
          border-color: #e2e8f0;
        }

        .contact-info-card:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 127, 0, 0.4);
        }

        .card-icon-bubble {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background: rgba(255, 127, 0, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 4px;
        }

        .contact-info-card h3 {
          font-size: 1rem;
          font-weight: 700;
          margin: 0;
          color: var(--app-text, #f1f5f9);
        }

        :global(html[data-theme='light']) .contact-info-card h3 {
          color: #0f172a;
        }

        .contact-info-card p {
          font-size: 0.84rem !important;
          margin: 0 !important;
          color: var(--app-text-muted, #94a3b8) !important;
        }

        .card-link {
          font-size: 0.88rem;
          font-weight: 700;
          color: #ff7f00;
          text-decoration: none;
          margin-top: 4px;
          display: inline-block;
        }

        .card-link:hover {
          text-decoration: underline;
        }

        .faq-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .faq-item {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--app-border, rgba(255, 255, 255, 0.06));
          border-radius: 10px;
          padding: 16px;
        }

        :global(html[data-theme='light']) .faq-item {
          background: #f8fafc;
          border-color: #e2e8f0;
        }

        .faq-item h4 {
          font-size: 0.92rem;
          font-weight: 700;
          margin: 0 0 6px;
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--app-text, #f1f5f9);
        }

        :global(html[data-theme='light']) .faq-item h4 {
          color: #0f172a;
        }

        .faq-item p {
          font-size: 0.85rem !important;
          margin: 0 !important;
          color: var(--app-text-muted, #94a3b8) !important;
          line-height: 1.5;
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
