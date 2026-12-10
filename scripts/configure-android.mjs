import fs from 'fs';
import path from 'path';

const androidRoot = path.resolve('android');
const resDir = path.join(androidRoot, 'app/src/main/res');
const manifestPath = path.join(androidRoot, 'app/src/main/AndroidManifest.xml');
const resDrawableDir = path.join(resDir, 'drawable');
const resAnyDpiDir = path.join(resDir, 'mipmap-anydpi-v26');
const resValuesDir = path.join(resDir, 'values');
const resValuesV31Dir = path.join(resDir, 'values-v31');
const androidIconsSourceDir = path.resolve('scripts/android-icons');
const mainActivityPath = path.join(
  androidRoot,
  'app/src/main/java/com/prayertimes/screensaver/MainActivity.java'
);

if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at:', manifestPath);
  process.exit(1);
}

// ---------- 1. Remove ALL Default Capacitor Splash & Launcher Assets ----------
fs.mkdirSync(resDrawableDir, { recursive: true });
fs.mkdirSync(resAnyDpiDir, { recursive: true });
fs.mkdirSync(resValuesDir, { recursive: true });

for (const entry of fs.readdirSync(resDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const dirPath = path.join(resDir, entry.name);

  if (entry.name.startsWith('drawable')) {
    for (const file of fs.readdirSync(dirPath)) {
      if (
        file.startsWith('splash') ||
        file.startsWith('ic_launcher') ||
        file.startsWith('tv_banner')
      ) {
        fs.unlinkSync(path.join(dirPath, file));
      }
    }
    // Remove empty density/variant folders like drawable-v24 or drawable-port-xhdpi
    if (entry.name !== 'drawable' && fs.readdirSync(dirPath).length === 0) {
      fs.rmdirSync(dirPath);
    }
  }
}

// Remove Capacitor's default color resource if it collides with drawable/ic_launcher_background
const oldBgColorXml = path.join(resValuesDir, 'ic_launcher_background.xml');
if (fs.existsSync(oldBgColorXml)) {
  fs.unlinkSync(oldBgColorXml);
}

// ---------- 2. Install Crisp 8-Bit PNG Launcher Icons, Adaptive Layers & TV Banner ----------
const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

fs.copyFileSync(
  path.join(androidIconsSourceDir, 'ic_launcher_background.png'),
  path.join(resDrawableDir, 'ic_launcher_background.png')
);
fs.copyFileSync(
  path.join(androidIconsSourceDir, 'ic_launcher_foreground.png'),
  path.join(resDrawableDir, 'ic_launcher_foreground.png')
);
fs.copyFileSync(
  path.join(androidIconsSourceDir, 'splash_logo.png'),
  path.join(resDrawableDir, 'splash_logo.png')
);
fs.copyFileSync(
  path.join(androidIconsSourceDir, 'tv_banner.png'),
  path.join(resDrawableDir, 'tv_banner.png')
);

fs.writeFileSync(path.join(resAnyDpiDir, 'ic_launcher.xml'), adaptiveIconXml, 'utf8');
fs.writeFileSync(path.join(resAnyDpiDir, 'ic_launcher_round.xml'), adaptiveIconXml, 'utf8');

// Copy legacy mipmap 8-bit PNG icons across all densities (used by PackageInstaller & API < 26)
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

// ---------- 3. Replace Blue Capacitor Splash Screen With Deep Emerald Brand Launch ----------
const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#06241D</color>
    <color name="colorPrimaryDark">#041814</color>
    <color name="colorAccent">#F3D478</color>
    <color name="splashBackground">#051E19</color>
</resources>
`;
fs.writeFileSync(path.join(resValuesDir, 'colors.xml'), colorsXml, 'utf8');

const splashLayerXml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@color/splashBackground" />
    <item>
        <bitmap
            android:gravity="center"
            android:src="@drawable/splash_logo" />
    </item>
</layer-list>
`;
fs.writeFileSync(path.join(resDrawableDir, 'splash.xml'), splashLayerXml, 'utf8');

const stylesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
        <item name="android:windowBackground">@color/splashBackground</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="windowSplashScreenBackground">@color/splashBackground</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>
</resources>
`;
fs.writeFileSync(path.join(resValuesDir, 'styles.xml'), stylesXml, 'utf8');

if (fs.existsSync(resValuesV31Dir)) {
  fs.writeFileSync(path.join(resValuesV31Dir, 'styles.xml'), stylesXml, 'utf8');
}

// ---------- 4. Patch AndroidManifest.xml ----------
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

if (!manifest.includes('android:icon=')) {
  manifest = manifest.replace(
    '<application',
    '<application\n        android:icon="@mipmap/ic_launcher"'
  );
}

if (!manifest.includes('android:roundIcon=')) {
  manifest = manifest.replace(
    '<application',
    '<application\n        android:roundIcon="@mipmap/ic_launcher_round"'
  );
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

// ---------- 5. Patch MainActivity.java ----------
if (fs.existsSync(mainActivityPath)) {
  const enhancedMainActivity = `package com.prayertimes.screensaver;

import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private void applyImmersiveMode() {
        View decorView = getWindow().getDecorView();
        decorView.setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        applyImmersiveMode();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applyImmersiveMode();
        }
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

console.log('Configured 8-bit Islamic app icons, emerald splash screen (no Capacitor blue icon), TV banner, AndroidManifest.xml, and MainActivity.java.');
