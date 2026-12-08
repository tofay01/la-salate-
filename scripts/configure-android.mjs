import fs from 'fs';
import path from 'path';

const androidRoot = path.resolve('android');
const resDir = path.join(androidRoot, 'app/src/main/res');
const manifestPath = path.join(androidRoot, 'app/src/main/AndroidManifest.xml');
const resDrawableDir = path.join(resDir, 'drawable');
const resAnyDpiDir = path.join(resDir, 'mipmap-anydpi-v26');
const androidIconsSourceDir = path.resolve('scripts/android-icons');
const mainActivityPath = path.join(
  androidRoot,
  'app/src/main/java/com/prayertimes/screensaver/MainActivity.java'
);

if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at:', manifestPath);
  process.exit(1);
}

// ---------- 1. Adaptive Icons & TV Banner Using Custom Brand Crest PNGs ----------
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

const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

// Remove any stale vector XMLs that would collide with PNG resource names
for (const staleFile of [
  'ic_launcher_foreground.xml',
  'tv_banner.xml',
  'ic_launcher_background.png',
]) {
  const target = path.join(resDrawableDir, staleFile);
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
}

fs.writeFileSync(path.join(resDrawableDir, 'ic_launcher_background.xml'), icLauncherBackgroundXml, 'utf8');
fs.copyFileSync(
  path.join(androidIconsSourceDir, 'ic_launcher_foreground.png'),
  path.join(resDrawableDir, 'ic_launcher_foreground.png')
);
fs.copyFileSync(
  path.join(androidIconsSourceDir, 'tv_banner.png'),
  path.join(resDrawableDir, 'tv_banner.png')
);
fs.writeFileSync(path.join(resAnyDpiDir, 'ic_launcher.xml'), adaptiveIconXml, 'utf8');
fs.writeFileSync(path.join(resAnyDpiDir, 'ic_launcher_round.xml'), adaptiveIconXml, 'utf8');

// Copy legacy mipmap PNG icons across all densities
const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];
for (const density of densities) {
  const dir = path.join(resDir, `mipmap-${density}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(
    path.join(androidIconsSourceDir, `ic_launcher_${density}.png`),
    path.join(dir, 'ic_launcher.png')
  );
  fs.copyFileSync(
    path.join(androidIconsSourceDir, `ic_launcher_round_${density}.png`),
    path.join(dir, 'ic_launcher_round.png')
  );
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
