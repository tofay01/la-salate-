import React from 'react';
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

export const MosqueBrandEmblem: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 6C24 14 14 20 14 34V54H50V34C50 20 40 14 32 6Z"
      stroke="url(#brand-gold)"
      strokeWidth="2.2"
      fill="rgba(212, 175, 55, 0.08)"
    />
    <path
      d="M32 17C27 22 22 26 22 33V48H42V33C42 26 37 22 32 17Z"
      stroke="url(#brand-gold)"
      strokeWidth="1.8"
    />
    <path d="M10 54H54" stroke="url(#brand-gold)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M18 54V36M46 54V36" stroke="url(#brand-gold)" strokeWidth="1.6" />
    <path d="M32 3V8" stroke="url(#brand-gold)" strokeWidth="2" strokeLinecap="round" />
    <circle cx="32" cy="3" r="1.5" fill="#F3D478" />
    <defs>
      <linearGradient id="brand-gold" x1="10" y1="6" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F8E4A0" />
        <stop offset="0.5" stopColor="#D4AF37" />
        <stop offset="1" stopColor="#9E7B27" />
      </linearGradient>
    </defs>
  </svg>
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
