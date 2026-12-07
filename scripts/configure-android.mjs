import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const androidRoot = path.resolve('android');
const resDir = path.join(androidRoot, 'app/src/main/res');
const manifestPath = path.join(androidRoot, 'app/src/main/AndroidManifest.xml');
const resDrawableDir = path.join(resDir, 'drawable');
const resAnyDpiDir = path.join(resDir, 'mipmap-anydpi-v26');
const mainActivityPath = path.join(
  androidRoot,
  'app/src/main/java/com/prayertimes/screensaver/MainActivity.java'
);

if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at:', manifestPath);
  process.exit(1);
}

// ---------- Pure-Node PNG Generator for Expressive Mosque + Crescent Icon ----------
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePngRGBA(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0; // filter type 0
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function renderPrayerIconPng(size, roundMask = false) {
  const buf = Buffer.alloc(size * size * 4);
  const cx = 0.5;
  const cy = 0.5;

  const setPixel = (x, y, r, g, b, a = 255) => {
    const idx = (y * size + x) * 4;
    buf[idx] = r;
    buf[idx + 1] = g;
    buf[idx + 2] = b;
    buf[idx + 3] = a;
  };

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = (px + 0.5) / size;
      const ny = (py + 0.5) / size;

      // Mask shape (rounded square or circle)
      const dx = Math.abs(nx - cx);
      const dy = Math.abs(ny - cy);
      let inside = true;
      let onBorder = false;

      if (roundMask) {
        const dist = Math.hypot(nx - cx, ny - cy);
        inside = dist <= 0.48;
        onBorder = dist <= 0.48 && dist >= 0.445;
      } else {
        const cornerR = 0.19;
        const inner = 0.48 - cornerR;
        const rx = Math.max(0, dx - inner);
        const ry = Math.max(0, dy - inner);
        const cornerDist = Math.hypot(rx, ry);
        inside = dx <= 0.48 && dy <= 0.48 && cornerDist <= cornerR;
        const borderInner = 0.445 - cornerR;
        const brx = Math.max(0, dx - borderInner);
        const bry = Math.max(0, dy - borderInner);
        onBorder =
          inside &&
          (dx >= 0.445 || dy >= 0.445 || Math.hypot(brx, bry) >= cornerR * 0.88);
      }

      if (!inside) {
        setPixel(px, py, 0, 0, 0, 0);
        continue;
      }

      // Rich emerald radial gradient
      const radial = Math.min(1, Math.hypot(nx - 0.5, ny - 0.35) / 0.65);
      let r = Math.round(13 - radial * 8);
      let g = Math.round(68 - radial * 36);
      let b = Math.round(55 - radial * 28);

      // Gold frame
      if (onBorder) {
        r = 224;
        g = 185;
        b = 88;
      }

      // Crescent moon at top center
      const moonOuter = Math.hypot(nx - 0.5, ny - 0.24) <= 0.085;
      const moonCut = Math.hypot(nx - 0.535, ny - 0.225) <= 0.068;
      const isCrescent = moonOuter && !moonCut;

      // Dome
      const domeY = ny - 0.52;
      const domeX = (nx - 0.5) / 0.21;
      const isDome = ny <= 0.52 && ny >= 0.31 && domeX * domeX + (domeY / 0.21) * (domeY / 0.21) <= 1.0;

      // Spire
      const isSpire = Math.abs(nx - 0.5) <= 0.012 && ny >= 0.27 && ny <= 0.33;

      // Left & right minarets
      const isLeftMinaret = nx >= 0.2 && nx <= 0.25 && ny >= 0.39 && ny <= 0.76;
      const isLeftTop = ny >= 0.32 && ny <= 0.39 && Math.abs(nx - 0.225) <= ((ny - 0.32) / 0.07) * 0.03;
      const isRightMinaret = nx >= 0.75 && nx <= 0.8 && ny >= 0.39 && ny <= 0.76;
      const isRightTop = ny >= 0.32 && ny <= 0.39 && Math.abs(nx - 0.775) <= ((ny - 0.32) / 0.07) * 0.03;

      // Facade & Mihrab doorway
      const isFacade = nx >= 0.27 && nx <= 0.73 && ny >= 0.52 && ny <= 0.76;
      const isDoor =
        nx >= 0.41 &&
        nx <= 0.59 &&
        ny >= 0.58 &&
        ny <= 0.76 &&
        (ny >= 0.65 || Math.hypot((nx - 0.5) / 0.09, (ny - 0.65) / 0.07) <= 1.0);

      // Base line
      const isBase = nx >= 0.16 && nx <= 0.84 && ny >= 0.755 && ny <= 0.785;

      // Prayer clock inside door
      const clockDist = Math.hypot(nx - 0.5, ny - 0.67);
      const isClockRing = clockDist <= 0.045 && clockDist >= 0.033;
      const isClockHand =
        (Math.abs(nx - 0.5) <= 0.008 && ny >= 0.642 && ny <= 0.675) ||
        (Math.abs(ny - 0.67) <= 0.008 && nx >= 0.5 && nx <= 0.525);

      const isGoldShape =
        isCrescent ||
        isDome ||
        isSpire ||
        isLeftMinaret ||
        isLeftTop ||
        isRightMinaret ||
        isRightTop ||
        isBase ||
        isClockRing ||
        isClockHand;

      if (isGoldShape) {
        // Warm luminous gold gradient
        const highlight = Math.max(0, 1 - ny * 0.8);
        r = Math.min(255, Math.round(212 + highlight * 38));
        g = Math.min(255, Math.round(168 + highlight * 52));
        b = Math.min(255, Math.round(62 + highlight * 48));
      } else if (isDoor) {
        r = 10;
        g = 46;
        b = 37;
      } else if (isFacade) {
        r = 195;
        g = 156;
        b = 64;
        if (nx >= 0.29 && nx <= 0.71 && ny >= 0.54 && ny <= 0.74) {
          r = 14;
          g = 62;
          b = 50;
        }
      }

      setPixel(px, py, r, g, b, 255);
    }
  }

  return encodePngRGBA(size, size, buf);
}

// ---------- 1. Adaptive Vector Icons (Android 8+) ----------
fs.mkdirSync(resDrawableDir, { recursive: true });
fs.mkdirSync(resAnyDpiDir, { recursive: true });

const icLauncherBackgroundXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient
        android:type="radial"
        android:gradientRadius="75%p"
        android:centerX="0.5"
        android:centerY="0.35"
        android:startColor="#0E4A3D"
        android:centerColor="#06241D"
        android:endColor="#031410" />
</shape>
`;

const icLauncherForegroundXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <!-- Outer Subtle Gold Ring -->
    <path
        android:pathData="M54,19 A35,35 0 1,1 53.99,19 Z"
        android:strokeWidth="1.4"
        android:strokeColor="#80F3D478"
        android:fillColor="#00000000" />

    <!-- Crescent Moon Above Dome -->
    <path
        android:fillColor="#F6D87E"
        android:pathData="M57,23.5 A6.5,6.5 0 1,0 57,34.5 A5.1,5.1 0 1,1 57,23.5 Z" />

    <!-- Mosque Spire & Main Dome -->
    <path
        android:strokeWidth="1.6"
        android:strokeColor="#F6D87E"
        android:strokeLineCap="round"
        android:pathData="M54,34 L54,39" />
    <path
        android:fillColor="#E4BD5A"
        android:pathData="M36,56 C36,44 45,38 54,37 C63,38 72,44 72,56 Z" />

    <!-- Left & Right Minarets -->
    <path
        android:fillColor="#E4BD5A"
        android:pathData="M27,44 L29.5,37 L32,44 L32,76 L27,76 Z" />
    <path
        android:fillColor="#E4BD5A"
        android:pathData="M76,44 L78.5,37 L81,44 L81,76 L76,76 Z" />

    <!-- Facade & Glowing Mihrab Arch -->
    <path
        android:fillColor="#093329"
        android:strokeColor="#E4BD5A"
        android:strokeWidth="1.6"
        android:pathData="M34,56 L74,56 L74,76 L34,76 Z" />
    <path
        android:fillColor="#114C3E"
        android:strokeColor="#F6D87E"
        android:strokeWidth="1.6"
        android:pathData="M45,76 L45,66 C45,60 54,57.5 54,57.5 C54,57.5 63,60 63,66 L63,76 Z" />

    <!-- Prayer Clock Inside Mihrab -->
    <path
        android:strokeColor="#FFF0B3"
        android:strokeWidth="1.3"
        android:fillColor="#00000000"
        android:pathData="M54,62.5 A4.5,4.5 0 1,1 53.99,62.5 Z" />
    <path
        android:strokeColor="#FFF0B3"
        android:strokeWidth="1.3"
        android:strokeLineCap="round"
        android:pathData="M54,64.2 L54,67 L56.2,68.2" />

    <!-- Base Line -->
    <path
        android:strokeColor="#F6D87E"
        android:strokeWidth="2"
        android:strokeLineCap="round"
        android:pathData="M23,76.5 L85,76.5" />
</vector>
`;

const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

// Rich Android TV Banner (320x180dp)
const tvBannerXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="320dp"
    android:height="180dp"
    android:viewportWidth="320"
    android:viewportHeight="180">

    <!-- Deep Emerald Gradient Backdrop -->
    <path
        android:fillColor="#06241D"
        android:pathData="M0,0 L320,0 L320,180 L0,180 Z" />
    <path
        android:fillColor="#0C3F34"
        android:pathData="M0,0 L210,0 C170,80 120,140 0,180 Z" />

    <!-- Outer Gold Frame -->
    <path
        android:strokeColor="#D4AF37"
        android:strokeWidth="3"
        android:fillColor="#00000000"
        android:pathData="M8,8 L312,8 L312,172 L8,172 Z" />

    <!-- Ornamental Islamic 8-Point Star Halo -->
    <path
        android:strokeColor="#40F3D478"
        android:strokeWidth="1.5"
        android:fillColor="#00000000"
        android:pathData="M160,26 L180,68 L224,90 L180,112 L160,154 L140,112 L96,90 L140,68 Z" />

    <!-- Crescent Moon -->
    <path
        android:fillColor="#F6D87E"
        android:pathData="M166,24 A13,13 0 1,0 166,46 A10,10 0 1,1 166,24 Z" />

    <!-- Mosque Dome & Spire -->
    <path
        android:strokeColor="#F6D87E"
        android:strokeWidth="2.5"
        android:strokeLineCap="round"
        android:pathData="M160,45 L160,55" />
    <path
        android:fillColor="#E4BD5A"
        android:pathData="M124,90 C124,66 141,56 160,54 C179,56 196,66 196,90 Z" />

    <!-- Left & Right Minarets -->
    <path
        android:fillColor="#E4BD5A"
        android:pathData="M104,64 L109,50 L114,64 L114,136 L104,136 Z" />
    <path
        android:fillColor="#E4BD5A"
        android:pathData="M206,64 L211,50 L216,64 L216,136 L206,136 Z" />

    <!-- Facade & Mihrab Arch -->
    <path
        android:fillColor="#093329"
        android:strokeColor="#E4BD5A"
        android:strokeWidth="2.5"
        android:pathData="M120,90 L200,90 L200,136 L120,136 Z" />
    <path
        android:fillColor="#114C3E"
        android:strokeColor="#F6D87E"
        android:strokeWidth="2.5"
        android:pathData="M142,136 L142,114 C142,102 160,96 160,96 C160,96 178,102 178,114 L178,136 Z" />

    <!-- Prayer Clock Inside Mihrab -->
    <path
        android:strokeColor="#FFF0B3"
        android:strokeWidth="2"
        android:fillColor="#00000000"
        android:pathData="M160,108 A9,9 0 1,1 159.99,108 Z" />
    <path
        android:strokeColor="#FFF0B3"
        android:strokeWidth="2"
        android:strokeLineCap="round"
        android:pathData="M160,111.5 L160,117 L164.5,119.5" />

    <!-- Base Line -->
    <path
        android:strokeColor="#F6D87E"
        android:strokeWidth="3"
        android:strokeLineCap="round"
        android:pathData="M92,137 L228,137" />
</vector>
`;

fs.writeFileSync(path.join(resDrawableDir, 'ic_launcher_background.xml'), icLauncherBackgroundXml, 'utf8');
fs.writeFileSync(path.join(resDrawableDir, 'ic_launcher_foreground.xml'), icLauncherForegroundXml, 'utf8');
fs.writeFileSync(path.join(resDrawableDir, 'tv_banner.xml'), tvBannerXml, 'utf8');
fs.writeFileSync(path.join(resAnyDpiDir, 'ic_launcher.xml'), adaptiveIconXml, 'utf8');
fs.writeFileSync(path.join(resAnyDpiDir, 'ic_launcher_round.xml'), adaptiveIconXml, 'utf8');

// Overwrite legacy mipmap PNG icons so no default Capacitor atom icon remains anywhere
const densities = [
  { folder: 'mipmap-mdpi', size: 48 },
  { folder: 'mipmap-hdpi', size: 72 },
  { folder: 'mipmap-xhdpi', size: 96 },
  { folder: 'mipmap-xxhdpi', size: 144 },
  { folder: 'mipmap-xxxhdpi', size: 192 },
];

for (const { folder, size } of densities) {
  const dir = path.join(resDir, folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), renderPrayerIconPng(size, false));
  fs.writeFileSync(path.join(dir, 'ic_launcher_round.png'), renderPrayerIconPng(size, true));
  const fg = path.join(dir, 'ic_launcher_foreground.png');
  if (fs.existsSync(fg)) {
    fs.unlinkSync(fg);
  }
}

// ---------- 2. Patch AndroidManifest.xml ----------
let manifest = fs.readFileSync(manifestPath, 'utf8');

const extraFeaturesAndPerms = `
    <uses-feature android:name="android.software.leanback" android:required="false" />
    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />
    <uses-feature android:name="android.hardware.location.gps" android:required="false" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
`;

if (!manifest.includes('android.software.leanback')) {
  manifest = manifest.replace('<application', `${extraFeaturesAndPerms}\n    <application`);
}

if (!manifest.includes('android:banner=')) {
  manifest = manifest.replace(
    '<application',
    '<application\n        android:banner="@drawable/tv_banner"'
  );
}

if (!manifest.includes('android.intent.category.LEANBACK_LAUNCHER')) {
  manifest = manifest.replace(
    '<category android:name="android.intent.category.LAUNCHER" />',
    '<category android:name="android.intent.category.LAUNCHER" />\n                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />'
  );
}

fs.writeFileSync(manifestPath, manifest, 'utf8');

// ---------- 3. Patch MainActivity.java ----------
if (fs.existsSync(mainActivityPath)) {
  const enhancedMainActivity = `package com.prayertimes.screensaver;

import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    @Override
    public void onStart() {
        super.onStart();
        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebSettings settings = this.bridge.getWebView().getSettings();
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setGeolocationEnabled(true);
            settings.setUseWideViewPort(true);
            settings.setLoadWithOverviewMode(true);
        }
    }
}
`;
  fs.writeFileSync(mainActivityPath, enhancedMainActivity, 'utf8');
}

console.log('Configured expressive Islamic icons, TV banner, AndroidManifest.xml, and MainActivity.java.');
