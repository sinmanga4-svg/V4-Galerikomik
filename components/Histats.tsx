'use client';

import React from 'react';
import Script from 'next/script';

export default function Histats() {
  return (
    <div style={{ display: 'none' }} aria-hidden="true">
      {/* Histats.com START (aync) */}
      <Script
        id="histats-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            var _Hasync = _Hasync || [];
            _Hasync.push(['Histats.start', '1,5049774,4,0,0,0,00010000']);
            _Hasync.push(['Histats.fasi', '1']);
            _Hasync.push(['Histats.track_hits', '']);
            (function() {
              var hs = document.createElement('script'); hs.type = 'text/javascript'; hs.async = true;
              hs.src = ('//s10.histats.com/js15_as.js');
              (document.getElementsByTagName('head')[0] || document.getElementsByTagName('body')[0]).appendChild(hs);
            })();
          `,
        }}
      />
      <noscript>
        <a href="/" target="_blank" rel="noopener noreferrer">
          <img
            src="//sstatic1.histats.com/0.gif?5049774&101"
            alt=""
            style={{ border: 0 }}
          />
        </a>
      </noscript>
      {/* Histats.com END */}
    </div>
  );
}
