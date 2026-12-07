import fs from 'fs';
import path from 'path';

const androidRoot = path.resolve('android');
const manifestPath = path.join(androidRoot, 'app/src/main/AndroidManifest.xml');
const resDrawableDir = path.join(androidRoot, 'app/src/main/res/drawable');
const mainActivityPath = path.join(
  androidRoot,
  'app/src/main/java/com/prayertimes/screensaver/MainActivity.java'
);

if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at:', manifestPath);
  process.exit(1);
}

// 1. Create crisp emerald & gold TV banner vector drawable
fs.mkdirSync(resDrawableDir, { recursive: true });
const bannerXml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="rectangle">
            <gradient
                android:angle="45"
                android:startColor="#051E19"
                android:centerColor="#093229"
                android:endColor="#0D4336" />
            <stroke android:width="3dp" android:color="#D4AF37" />
        </shape>
    </item>
</layer-list>
`;
fs.writeFileSync(path.join(resDrawableDir, 'tv_banner.xml'), bannerXml, 'utf8');

// 2. Patch AndroidManifest.xml for Android Phone + Android TV + Geolocation + WakeLock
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

// 3. Patch MainActivity.java to keep screen on (screensaver) & allow automatic Adhan playback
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
        }
    }
}
`;
  fs.writeFileSync(mainActivityPath, enhancedMainActivity, 'utf8');
}

console.log('Configured AndroidManifest.xml, tv_banner.xml, and MainActivity.java for Android Phone & Android TV.');
