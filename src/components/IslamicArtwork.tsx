import React, { useEffect, useState } from 'react';
import { PrayerKey } from '../types';

export const IslamicLatticePattern: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    width="100%"
    height="100%"
  >
    <defs>
      <pattern
        id="islamic-star-lattice"
        width="96"
        height="96"
        patternUnits="userSpaceOnUse"
      >
        <g fill="none" stroke="#D4AF37" strokeWidth="0.7" strokeOpacity="0.16">
          <path d="M48 0 L62 34 L96 48 L62 62 L48 96 L34 62 L0 48 L34 34 Z" />
          <path d="M48 14 L58 38 L82 48 L58 58 L48 82 L38 58 L14 48 L38 38 Z" />
          <rect x="24" y="24" width="48" height="48" transform="rotate(45 48 48)" />
          <circle cx="48" cy="48" r="10" />
          <path d="M0 0 L24 24 M96 0 L72 24 M0 96 L24 72 M96 96 L72 72" />
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#islamic-star-lattice)" />
  </svg>
);

export const MosqueBrandEmblem: React.FC<{ className?: string }> = ({ className = 'w-12 h-11' }) => (
  <div
    className={`flex items-center justify-center shrink-0 ${className}`}
    aria-hidden="true"
  >
    <img
      src="/icons/app-logo.png"
      alt="شعار صلاة المسلم"
      className="w-full h-full object-contain drop-shadow-[0_2px_12px_rgba(243,212,120,0.42)] select-none pointer-events-none"
    />
  </div>
);

export const MosqueSunsetArtwork: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 900 420"
    preserveAspectRatio="xMidYMid slice"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="mosque-sky" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#083029" />
        <stop offset="35%" stopColor="#144D46" />
        <stop offset="68%" stopColor="#B86B2B" />
        <stop offset="88%" stopColor="#E9A24B" />
        <stop offset="100%" stopColor="#F8D27A" />
      </linearGradient>
      <radialGradient id="sunset-sun" cx="62%" cy="76%" r="36%">
        <stop offset="0%" stopColor="#FFF7D6" stopOpacity="1" />
        <stop offset="22%" stopColor="#F7C964" stopOpacity="0.85" />
        <stop offset="55%" stopColor="#E07D32" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#0A332B" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mosque-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F9EFE0" />
        <stop offset="50%" stopColor="#E0CCA7" />
        <stop offset="100%" stopColor="#A68254" />
      </linearGradient>
      <linearGradient id="water-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#264C49" />
        <stop offset="45%" stopColor="#123935" />
        <stop offset="100%" stopColor="#061D19" />
      </linearGradient>
      <linearGradient id="water-glow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F9CC69" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#D87D2F" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Sky */}
    <rect width="900" height="335" fill="url(#mosque-sky)" />
    <rect width="900" height="335" fill="url(#sunset-sun)" />

    {/* Distant Horizon Hills */}
    <path
      d="M0 320 Q180 285 380 315 T740 300 T900 315 L900 335 L0 335 Z"
      fill="#153B34"
      opacity="0.7"
    />

    {/* Sun Disc */}
    <circle cx="555" cy="296" r="36" fill="#FFF2BA" opacity="0.92" />

    {/* Soaring Birds */}
    <g stroke="#1C332D" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.7">
      <path d="M510 140 Q517 132 524 139 Q531 132 538 140" />
      <path d="M548 160 Q554 153 560 159 Q566 153 572 160" />
      <path d="M582 135 Q587 129 592 134 Q597 129 602 135" />
      <path d="M475 166 Q481 160 487 165 Q493 160 499 166" />
      <path d="M615 172 Q620 167 625 171 Q630 167 635 172" />
    </g>

    {/* Grand Mosque Architectural Silhouette */}
    <g transform="translate(115, 70)">
      {/* Left Tall Minaret */}
      <rect x="64" y="54" width="14" height="206" fill="url(#mosque-body)" />
      <path d="M61 112 H81 M60 158 H82" stroke="#D4AF37" strokeWidth="2.5" />
      <path d="M64 54 L71 22 L78 54 Z" fill="#F4D57F" />
      <line x1="71" y1="12" x2="71" y2="24" stroke="#F8E4A0" strokeWidth="2" />

      {/* Center-Left Minaret */}
      <rect x="134" y="84" width="11" height="176" fill="url(#mosque-body)" />
      <path d="M131 134 H148" stroke="#D4AF37" strokeWidth="2" />
      <path d="M134 84 L139.5 58 L145 84 Z" fill="#F4D57F" />

      {/* Center-Right Minaret */}
      <rect x="278" y="84" width="11" height="176" fill="url(#mosque-body)" />
      <path d="M275 134 H292" stroke="#D4AF37" strokeWidth="2" />
      <path d="M278 84 L283.5 58 L289 84 Z" fill="#F4D57F" />

      {/* Far Right Minaret */}
      <rect x="334" y="68" width="13" height="192" fill="url(#mosque-body)" />
      <path d="M331 122 H350" stroke="#D4AF37" strokeWidth="2.2" />
      <path d="M334 68 L340.5 38 L347 68 Z" fill="#F4D57F" />

      {/* Main Central Dome */}
      <path
        d="M164 174 C164 118, 258 118, 258 174 Z"
        fill="url(#mosque-body)"
        stroke="#E9C873"
        strokeWidth="1.5"
      />
      <line x1="211" y1="100" x2="211" y2="120" stroke="#F8E4A0" strokeWidth="2.5" />
      <circle cx="211" cy="99" r="3.5" fill="#F8E4A0" />

      {/* Side Domes */}
      <path d="M100 198 C100 166, 152 166, 152 198 Z" fill="url(#mosque-body)" />
      <path d="M270 198 C270 166, 322 166, 322 198 Z" fill="url(#mosque-body)" />

      {/* Mosque Facade & Arched Colonnade */}
      <rect x="44" y="198" width="324" height="62" rx="2" fill="url(#mosque-body)" />
      <rect x="174" y="182" width="74" height="78" fill="#F6E9D2" />
      {/* Central Mihrab Arch Door */}
      <path d="M192 260 V222 C192 204, 230 204, 230 222 V260 Z" fill="#F5A642" opacity="0.9" />

      {/* Warm Lit Arcade Windows */}
      <g fill="#F8B856" opacity="0.92">
        <path d="M62 252 V232 C62 224, 76 224, 76 232 V252 Z" />
        <path d="M88 252 V232 C88 224, 102 224, 102 232 V252 Z" />
        <path d="M114 252 V232 C114 224, 128 224, 128 232 V252 Z" />
        <path d="M140 252 V232 C140 224, 154 224, 154 232 V252 Z" />
        <path d="M266 252 V232 C266 224, 280 224, 280 232 V252 Z" />
        <path d="M292 252 V232 C292 224, 306 224, 306 232 V252 Z" />
        <path d="M318 252 V232 C318 224, 332 224, 332 232 V252 Z" />
        <path d="M344 252 V232 C344 224, 358 224, 358 232 V252 Z" />
      </g>
    </g>

    {/* Palm Silhouettes on Left */}
    <g fill="#08241E" opacity="0.92">
      <path d="M35 335 Q45 270 52 218 L58 218 Q52 272 45 335 Z" />
      <path d="M55 220 Q22 206 6 222 Q28 218 55 224 Z" />
      <path d="M55 220 Q30 192 16 198 Q38 205 55 220 Z" />
      <path d="M55 220 Q60 186 78 190 Q66 204 57 220 Z" />
      <path d="M56 222 Q88 206 105 224 Q80 218 56 225 Z" />
      <path d="M56 224 Q80 234 94 250 Q72 236 56 226 Z" />

      <path d="M98 335 Q102 285 106 250 L111 250 Q108 286 105 335 Z" />
      <path d="M108 252 Q84 240 70 254 Q88 250 108 256 Z" />
      <path d="M109 252 Q118 228 135 234 Q120 242 110 254 Z" />
      <path d="M110 254 Q134 246 146 262 Q128 256 110 256 Z" />
    </g>

    {/* Water Reflection Surface */}
    <rect y="332" width="900" height="88" fill="url(#water-grad)" />
    <ellipse cx="555" cy="368" rx="140" ry="38" fill="url(#water-glow)" />
    <g stroke="#F7D179" strokeOpacity="0.35" strokeLinecap="round">
      <line x1="510" y1="344" x2="600" y2="344" strokeWidth="2" />
      <line x1="485" y1="355" x2="622" y2="355" strokeWidth="1.5" />
      <line x1="520" y1="368" x2="592" y2="368" strokeWidth="1.2" />
      <line x1="250" y1="350" x2="360" y2="350" strokeWidth="1.2" strokeOpacity="0.2" />
      <line x1="290" y1="364" x2="345" y2="364" strokeWidth="1" strokeOpacity="0.16" />
    </g>
  </svg>
);

export const SunriseHorizonArtwork: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 420 200"
    preserveAspectRatio="xMidYMid slice"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sunrise-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1B4842" />
        <stop offset="38%" stopColor="#C47835" />
        <stop offset="72%" stopColor="#F2B154" />
        <stop offset="100%" stopColor="#FFE196" />
      </linearGradient>
      <radialGradient id="sunrise-orb-glow" cx="38%" cy="66%" r="48%">
        <stop offset="0%" stopColor="#FFFCE6" stopOpacity="1" />
        <stop offset="30%" stopColor="#FFD26A" stopOpacity="0.85" />
        <stop offset="70%" stopColor="#E6873C" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#1B4842" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="420" height="200" fill="url(#sunrise-sky)" />
    <rect width="420" height="200" fill="url(#sunrise-orb-glow)" />

    {/* Rising Sun */}
    <circle cx="158" cy="126" r="28" fill="#FFF9D6" />

    {/* Layered Dawn Mountain Ridges */}
    <path
      d="M0 148 L65 112 L128 134 L198 118 L272 138 L352 104 L420 132 L420 200 L0 200 Z"
      fill="#38544B"
      opacity="0.65"
    />
    <path
      d="M0 162 L90 136 L166 154 L250 132 L338 152 L420 138 L420 200 L0 200 Z"
      fill="#183831"
      opacity="0.82"
    />
    <path
      d="M0 176 Q110 158 210 174 T420 168 L420 200 L0 200 Z"
      fill="#0B2923"
    />

    {/* Shimmering Reflection */}
    <g stroke="#FFE599" strokeOpacity="0.45" strokeLinecap="round">
      <line x1="128" y1="168" x2="188" y2="168" strokeWidth="2" />
      <line x1="140" y1="176" x2="176" y2="176" strokeWidth="1.5" />
    </g>
  </svg>
);

export const OrnamentalCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 37V15C3 8.37258 8.37258 3 15 3H37"
      stroke="#D4AF37"
      strokeWidth="1.5"
      strokeOpacity="0.85"
    />
    <path
      d="M8 32V16C8 11.5817 11.5817 8 16 8H32"
      stroke="#D4AF37"
      strokeWidth="1"
      strokeOpacity="0.55"
    />
    <path
      d="M14 14L20 11L17 17L14 23L11 17L5 14L11 11L14 5L17 11"
      stroke="#F3D478"
      strokeWidth="0.9"
      strokeOpacity="0.7"
    />
  </svg>
);

export const PrayerIconSvg: React.FC<{ prayerKey: PrayerKey; className?: string }> = ({
  prayerKey,
  className = 'w-7 h-7',
}) => {
  switch (prayerKey) {
    case 'fajr':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 22H27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M9 22A7 7 0 0 1 23 22" stroke="currentColor" strokeWidth="2" />
          <path
            d="M16 7V11M8.5 11.5L11 14M23.5 11.5L21 14M16 4L13.5 6.5M16 4L18.5 6.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M8 26H24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'sunrise':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="17" r="5.5" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2" />
          <path
            d="M16 5V8.5M16 25.5V27M5 17H8.5M23.5 17H27M8.2 9.2L10.7 11.7M23.8 9.2L21.3 11.7M8.2 24.8L10.7 22.3M23.8 24.8L21.3 22.3"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'dhuhr':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="5.5" fill="currentColor" />
          <path
            d="M16 4V7.5M16 24.5V28M4 16H7.5M24.5 16H28M7.5 7.5L10 10M24.5 7.5L22 10M7.5 24.5L10 22M24.5 24.5L22 22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'asr':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="19" cy="13" r="4.5" stroke="currentColor" strokeWidth="1.9" />
          <path
            d="M19 5V6.8M27 13H25.2M24.6 7.4L23.3 8.7M13.4 7.4L14.7 8.7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M9 24H21.5A3.5 3.5 0 0 0 22 17.05A5 5 0 0 0 12.2 15.6A4.2 4.2 0 0 0 9 24Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'maghrib':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 21H27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M10 21A6 6 0 0 1 22 21" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
          <path
            d="M16 8V11.5M9.5 12L11.8 14.3M22.5 12L20.2 14.3M8 25H24"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'isha':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M21.5 19.8A7.5 7.5 0 0 1 12.2 10.5A7.5 7.5 0 1 0 21.5 19.8Z"
            fill="currentColor"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M22 8.5L22.6 10.2L24.3 10.8L22.6 11.4L22 13.1L21.4 11.4L19.7 10.8L21.4 10.2Z" fill="currentColor" />
        </svg>
      );
  }
};

const BASMALA_ASSET_SRC = '/assets/aistudio/3273ffc66a5c80c0e2dafb1444c20b7f_1b725f13.jpg';
let cachedBasmalaTransparentUrl: string | null = null;
let basmalaLoadPromise: Promise<string | null> | null = null;

function extractTransparentBasmala(): Promise<string | null> {
  if (cachedBasmalaTransparentUrl) {
    return Promise.resolve(cachedBasmalaTransparentUrl);
  }
  if (basmalaLoadPromise) {
    return basmalaLoadPromise;
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }

  basmalaLoadPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;

        let minX = w;
        let minY = h;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4;
            const r = d[idx];
            const g = d[idx + 1];
            const b = d[idx + 2];
            const minC = Math.min(r, g, b);
            const maxC = Math.max(r, g, b);
            const chroma = maxC - minC;

            // Remove white and neutral light-gray background around and inside tendrils
            if (chroma < 26 && minC > 200) {
              if (minC >= 232) {
                d[idx] = 0;
                d[idx + 1] = 0;
                d[idx + 2] = 0;
                d[idx + 3] = 0;
              } else {
                const alpha = (232 - minC) / 32;
                d[idx + 3] = Math.round(alpha * 255);
              }
            }

            if (d[idx + 3] > 24) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        if (maxX > minX && maxY > minY) {
          const cropW = maxX - minX + 1;
          const cropH = maxY - minY + 1;
          const cropCanvas = document.createElement('canvas');
          cropCanvas.width = cropW;
          cropCanvas.height = cropH;
          const cropCtx = cropCanvas.getContext('2d');
          if (cropCtx) {
            cropCtx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
            cachedBasmalaTransparentUrl = cropCanvas.toDataURL('image/png');
            resolve(cachedBasmalaTransparentUrl);
            return;
          }
        }

        cachedBasmalaTransparentUrl = canvas.toDataURL('image/png');
        resolve(cachedBasmalaTransparentUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = BASMALA_ASSET_SRC;
  });

  return basmalaLoadPromise;
}

export const BasmalaPlaque: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [src, setSrc] = useState<string | null>(() => cachedBasmalaTransparentUrl);

  useEffect(() => {
    if (src) return;
    let active = true;
    extractTransparentBasmala().then((url) => {
      if (active && url) {
        setSrc(url);
      }
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!src) return null;

  return (
    <img
      src={src}
      alt="بسم الله الرحمن الرحيم"
      className={className}
    />
  );
};

const BASMALA_BANNER_SRC = '/assets/aistudio/753692ae9284a62922063cb0a3cb3e92_db44cea6.jpg';
interface ExtractedBannerData {
  url: string;
  aspectRatio: number;
}
let cachedBasmalaBanner: ExtractedBannerData | null = null;
let basmalaBannerLoadPromise: Promise<ExtractedBannerData | null> | null = null;

function extractTransparentBasmalaBanner(): Promise<ExtractedBannerData | null> {
  if (cachedBasmalaBanner) return Promise.resolve(cachedBasmalaBanner);
  if (basmalaBannerLoadPromise) return basmalaBannerLoadPromise;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }

  basmalaBannerLoadPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isWhiteBg = (pIdx: number) => {
          const i = pIdx * 4;
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const mn = Math.min(r, g, b);
          const mx = Math.max(r, g, b);
          return mn >= 216 && mx - mn <= 28;
        };

        const enqueue = (x: number, y: number) => {
          const pIdx = y * w + x;
          if (!visited[pIdx] && isWhiteBg(pIdx)) {
            visited[pIdx] = 1;
            queue[tail++] = pIdx;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        // Also seed enclosed bright white holes inside the right floral leaf curl
        for (let y = 0; y < h; y++) {
          for (let x = Math.floor(w * 0.72); x < w; x++) {
            const pIdx = y * w + x;
            if (!visited[pIdx]) {
              const i = pIdx * 4;
              const r = d[i];
              const g = d[i + 1];
              const b = d[i + 2];
              const mn = Math.min(r, g, b);
              const mx = Math.max(r, g, b);
              if (mn >= 242 && mx - mn <= 14) {
                visited[pIdx] = 1;
                queue[tail++] = pIdx;
              }
            }
          }
        }

        while (head < tail) {
          const pIdx = queue[head++];
          const px = pIdx % w;
          const py = (pIdx - px) / w;
          if (px > 0) enqueue(px - 1, py);
          if (px + 1 < w) enqueue(px + 1, py);
          if (py > 0) enqueue(px, py - 1);
          if (py + 1 < h) enqueue(px, py + 1);
        }

        let minX = w;
        let minY = h;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const pIdx = y * w + x;
            const i = pIdx * 4;
            if (visited[pIdx]) {
              d[i] = 0;
              d[i + 1] = 0;
              d[i + 2] = 0;
              d[i + 3] = 0;
            } else {
              const touchesBg =
                (x > 0 && visited[pIdx - 1]) ||
                (x + 1 < w && visited[pIdx + 1]) ||
                (y > 0 && visited[pIdx - w]) ||
                (y + 1 < h && visited[pIdx + w]);
              if (touchesBg) {
                const mn = Math.min(d[i], d[i + 1], d[i + 2]);
                const mx = Math.max(d[i], d[i + 1], d[i + 2]);
                if (mn >= 182 && mx - mn <= 36) {
                  d[i + 3] = Math.round(Math.max(0.08, Math.min(1, (234 - mn) / 52)) * 255);
                }
              }
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        if (maxX > minX && maxY > minY) {
          const cw = maxX - minX + 1;
          const ch = maxY - minY + 1;
          const cropCanvas = document.createElement('canvas');
          cropCanvas.width = cw;
          cropCanvas.height = ch;
          const cropCtx = cropCanvas.getContext('2d');
          if (cropCtx) {
            cropCtx.drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);
            cachedBasmalaBanner = {
              url: cropCanvas.toDataURL('image/png'),
              aspectRatio: cw / ch,
            };
            resolve(cachedBasmalaBanner);
            return;
          }
        }

        cachedBasmalaBanner = {
          url: canvas.toDataURL('image/png'),
          aspectRatio: w / h,
        };
        resolve(cachedBasmalaBanner);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = BASMALA_BANNER_SRC;
  });

  return basmalaBannerLoadPromise;
}

export const BasmalaBanner: React.FC<{
  className?: string;
  textClassName?: string;
}> = ({ className = '', textClassName = '' }) => {
  const [banner, setBanner] = useState<ExtractedBannerData | null>(() => cachedBasmalaBanner);

  useEffect(() => {
    if (banner) return;
    let active = true;
    extractTransparentBasmalaBanner().then((res) => {
      if (active && res) {
        setBanner(res);
      }
    });
    return () => {
      active = false;
    };
  }, [banner]);

  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}
      style={{ aspectRatio: banner ? `${banner.aspectRatio}` : '4.9 / 1' }}
    >
      {banner ? (
        <img
          src={banner.url}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.55)]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="w-[92%] h-[68%] rounded-full border-2 border-[#F3D478] bg-[#04523E]"
        />
      )}

      {/* Centered Basmala Calligraphy Safely Clear of the Right Floral Ornament */}
      <div className="absolute left-[6%] right-[19%] top-[16%] bottom-[12%] flex items-center justify-center px-1">
        <p
          dir="rtl"
          className={`font-amiri font-bold text-center whitespace-nowrap leading-none text-[#F8E4A0] [text-shadow:0_1px_6px_rgba(0,0,0,0.9),0_0_10px_rgba(243,212,120,0.35)] ${
            textClassName || 'text-[clamp(0.92rem,1.45vw,1.35rem)]'
          }`}
        >
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
      </div>
    </div>
  );
};

const VERSE_CARTOUCHE_SRC =
  '/assets/aistudio/dce5de4f9f5e0d11e5385825a1462404_57883b0f.jpg';
let cachedVerseCartoucheUrl: string | null = null;
let verseCartoucheLoadPromise: Promise<string | null> | null = null;

function extractExpandedVerseCartouche(): Promise<string | null> {
  if (cachedVerseCartoucheUrl) return Promise.resolve(cachedVerseCartoucheUrl);
  if (verseCartoucheLoadPromise) return verseCartoucheLoadPromise;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }

  verseCartoucheLoadPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const baseCanvas = document.createElement('canvas');
        baseCanvas.width = w;
        baseCanvas.height = h;
        const ctx = baseCanvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isWhiteBg = (pIdx: number) => {
          const i = pIdx * 4;
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const mn = Math.min(r, g, b);
          const mx = Math.max(r, g, b);
          return mn >= 216 && mx - mn <= 28;
        };

        const enqueue = (x: number, y: number) => {
          const pIdx = y * w + x;
          if (!visited[pIdx] && isWhiteBg(pIdx)) {
            visited[pIdx] = 1;
            queue[tail++] = pIdx;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const pIdx = queue[head++];
          const px = pIdx % w;
          const py = (pIdx - px) / w;
          if (px > 0) enqueue(px - 1, py);
          if (px + 1 < w) enqueue(px + 1, py);
          if (py > 0) enqueue(px, py - 1);
          if (py + 1 < h) enqueue(px, py + 1);
        }

        let minX = w;
        let minY = h;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const pIdx = y * w + x;
            const i = pIdx * 4;
            if (visited[pIdx]) {
              d[i] = 0;
              d[i + 1] = 0;
              d[i + 2] = 0;
              d[i + 3] = 0;
            } else {
              const touchesBg =
                (x > 0 && visited[pIdx - 1]) ||
                (x + 1 < w && visited[pIdx + 1]) ||
                (y > 0 && visited[pIdx - w]) ||
                (y + 1 < h && visited[pIdx + w]);
              if (touchesBg) {
                const r = d[i];
                const g = d[i + 1];
                const b = d[i + 2];
                const mn = Math.min(r, g, b);
                const mx = Math.max(r, g, b);
                if (mn >= 185 && mx - mn <= 36) {
                  d[i + 3] = Math.round(Math.max(0.08, Math.min(1, (235 - mn) / 50)) * 255);
                }
              }
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        if (maxX > minX && maxY > minY) {
          const cw = maxX - minX + 1;
          const ch = maxY - minY + 1;

          // Expand top and bottom vertical wall segments of the green plaque cleanly (+48px top, +48px bottom)
          const topBandStart = Math.round(h * 0.418);
          const topBandEnd = Math.round(h * 0.432);
          const bottomBandStart = Math.round(h * 0.562);
          const bottomBandEnd = Math.round(h * 0.576);
          const extraTop = Math.round(h * 0.11);
          const extraBottom = Math.round(h * 0.11);

          const topSegH = Math.max(1, topBandStart - minY);
          const topBandH = Math.max(1, topBandEnd - topBandStart);
          const midSegH = Math.max(1, bottomBandStart - topBandEnd);
          const bottomBandH = Math.max(1, bottomBandEnd - bottomBandStart);
          const bottomSegH = Math.max(1, maxY + 1 - bottomBandEnd);

          const outH = ch + extraTop + extraBottom;
          const outCanvas = document.createElement('canvas');
          outCanvas.width = cw;
          outCanvas.height = outH;
          const outCtx = outCanvas.getContext('2d');
          if (outCtx) {
            outCtx.imageSmoothingEnabled = true;
            outCtx.imageSmoothingQuality = 'high';
            let dy = 0;

            outCtx.drawImage(baseCanvas, minX, minY, cw, topSegH, 0, dy, cw, topSegH);
            dy += topSegH;

            outCtx.drawImage(
              baseCanvas,
              minX,
              topBandStart,
              cw,
              topBandH,
              0,
              dy,
              cw,
              topBandH + extraTop
            );
            dy += topBandH + extraTop;

            outCtx.drawImage(baseCanvas, minX, topBandEnd, cw, midSegH, 0, dy, cw, midSegH);
            dy += midSegH;

            outCtx.drawImage(
              baseCanvas,
              minX,
              bottomBandStart,
              cw,
              bottomBandH,
              0,
              dy,
              cw,
              bottomBandH + extraBottom
            );
            dy += bottomBandH + extraBottom;

            outCtx.drawImage(baseCanvas, minX, bottomBandEnd, cw, bottomSegH, 0, dy, cw, bottomSegH);

            cachedVerseCartoucheUrl = outCanvas.toDataURL('image/png');
            resolve(cachedVerseCartoucheUrl);
            return;
          }
        }

        cachedVerseCartoucheUrl = baseCanvas.toDataURL('image/png');
        resolve(cachedVerseCartoucheUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = VERSE_CARTOUCHE_SRC;
  });

  return verseCartoucheLoadPromise;
}

export const VerseCartoucheOrnament: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [src, setSrc] = useState<string | null>(() => cachedVerseCartoucheUrl);

  useEffect(() => {
    if (src) return;
    let active = true;
    extractExpandedVerseCartouche().then((url) => {
      if (active && url) {
        setSrc(url);
      }
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!src) {
    return (
      <img
        src={VERSE_CARTOUCHE_SRC}
        alt=""
        aria-hidden="true"
        className={`verse-cartouche-clip ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={className}
    />
  );
};
