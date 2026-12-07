import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Compass,
  Home,
  Info,
  Maximize2,
  Minimize2,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AboutView } from './components/AboutView';
import { AdhanOverlay } from './components/AdhanOverlay';
import { CityModal } from './components/CityModal';
import { IslamicLatticePattern, MosqueBrandEmblem } from './components/IslamicArtwork';
import { NotificationsView } from './components/NotificationsView';
import { QiblaView } from './components/QiblaView';
import { ScreensaverHome } from './components/ScreensaverHome';
import { SettingsView } from './components/SettingsView';
import { CITIES } from './data/cities';
import {
  AppSettings,
  AudioSlot,
  CalculationMethodId,
  CityOption,
  NavTabId,
  PrayerEntry,
  PrayerKey,
  StoredAudioMeta,
} from './types';
import {
  AdhanAudioController,
  deleteAdhanAudio,
  getAllAdhanAudioMeta,
  saveAdhanAudio,
} from './utils/audioStorage';
import { computePrayerSchedule, PRAYER_NAMES_AR } from './utils/prayerService';
import { useTvRemoteNavigation } from './utils/tvNavigation';

const STORAGE_KEY = 'islamic_prayer_screensaver_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  city: CITIES[0], // Riyadh
  calculationMethod: 'UmmAlQura',
  madhab: 'shafi',
  use24Hour: true,
  showSeconds: false,
  hijriOffset: 0,
  alerts: {
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  preAdhanMinutes: 0,
  enableSound: true,
  enableNotifications: false,
  showAdhanDuaOverlay: true,
  adhanVolume: 0.85,
  keepScreenAwake: true,
  oledShift: false,
};

function loadSavedSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      alerts: {
        ...DEFAULT_SETTINGS.alerts,
        ...(parsed.alerts || {}),
      },
      city: parsed.city && parsed.city.latitude ? parsed.city : DEFAULT_SETTINGS.city,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const NAV_ITEMS: { id: NavTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'qibla', label: 'القبلة', icon: Compass },
  { id: 'notifications', label: 'التنبيهات', icon: Bell },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
  { id: 'about', label: 'حول التطبيق', icon: Info },
];

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSavedSettings);
  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [now, setNow] = useState<Date>(() => new Date());
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const [audioMeta, setAudioMeta] = useState<Partial<Record<AudioSlot, StoredAudioMeta>>>({});
  const [previewPlayingSlot, setPreviewPlayingSlot] = useState<AudioSlot | null>(null);
  const [adhanOverlayState, setAdhanOverlayState] = useState<{
    isOpen: boolean;
    prayerKey: PrayerKey;
    prayerNameAr: string;
    audioSource: 'custom' | 'chime' | 'silent';
  }>({
    isOpen: false,
    prayerKey: 'dhuhr',
    prayerNameAr: 'الظهر',
    audioSource: 'chime',
  });

  const audioControllerRef = useRef<AdhanAudioController | null>(null);
  const lastTriggeredRef = useRef<string>('');
  const wakeLockSentinelRef = useRef<{ release: () => Promise<void> } | null>(null);

  if (!audioControllerRef.current) {
    audioControllerRef.current = new AdhanAudioController();
  }

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  // Load IndexedDB custom Adhan metadata
  useEffect(() => {
    getAllAdhanAudioMeta()
      .then((meta) => setAudioMeta(meta))
      .catch(() => {});
  }, []);

  // Live clock 1-second tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Track Fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Screen Wake Lock for Screensaver Mode
  const wakeLockSupported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  useEffect(() => {
    let cancelled = false;

    const syncWakeLock = async () => {
      if (!wakeLockSupported) return;
      if (settings.keepScreenAwake && document.visibilityState === 'visible') {
        try {
          const nav = navigator as unknown as {
            wakeLock: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
          };
          const sentinel = await nav.wakeLock.request('screen');
          if (!cancelled) {
            wakeLockSentinelRef.current = sentinel;
            setWakeLockActive(true);
          } else {
            sentinel.release().catch(() => {});
          }
        } catch {
          if (!cancelled) setWakeLockActive(false);
        }
      } else {
        if (wakeLockSentinelRef.current) {
          wakeLockSentinelRef.current.release().catch(() => {});
          wakeLockSentinelRef.current = null;
        }
        if (!cancelled) setWakeLockActive(false);
      }
    };

    syncWakeLock();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncWakeLock();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (wakeLockSentinelRef.current) {
        wakeLockSentinelRef.current.release().catch(() => {});
        wakeLockSentinelRef.current = null;
      }
    };
  }, [settings.keepScreenAwake, wakeLockSupported]);

  // Compute Prayer Schedule
  const schedule = useMemo(
    () =>
      computePrayerSchedule(
        now,
        settings.city,
        settings.calculationMethod,
        settings.madhab,
        settings.use24Hour
      ),
    [now, settings.city, settings.calculationMethod, settings.madhab, settings.use24Hour]
  );

  // Trigger Adhan Playback & Overlay
  const triggerAdhan = useCallback(
    async (prayerKey: PrayerKey) => {
      const prayerNameAr = PRAYER_NAMES_AR[prayerKey];
      const slot: AudioSlot = prayerKey === 'fajr' ? 'fajr' : 'regular';

      setPreviewPlayingSlot(null);

      let source: 'custom' | 'chime' | 'silent' = 'silent';
      if (settings.enableSound && audioControllerRef.current) {
        source = await audioControllerRef.current.play(slot, settings.adhanVolume, () => {
          // Keep overlay open until dismissed or user stops
        });
      }

      setAdhanOverlayState({
        isOpen: true,
        prayerKey,
        prayerNameAr,
        audioSource: source,
      });

      if (
        settings.enableNotifications &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(
            prayerKey === 'sunrise'
              ? `حان الآن موعد الشروق — ${settings.city.nameAr}`
              : `حان الآن موعد أذان ${prayerNameAr} — ${settings.city.nameAr}`
          );
        } catch {
          // Ignore notification failure on TV browsers
        }
      }
    },
    [settings.enableSound, settings.adhanVolume, settings.enableNotifications, settings.city.nameAr]
  );

  // Automatic Prayer Time Checker (runs every second via `now`)
  useEffect(() => {
    const nowMs = now.getTime();
    const dateStamp = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

    for (const entry of schedule.entries) {
      if (!settings.alerts[entry.key]) continue;
      const diff = nowMs - entry.time.getTime();
      if (diff >= 0 && diff < 4000) {
        const triggerId = `${dateStamp}-${entry.key}`;
        if (lastTriggeredRef.current !== triggerId) {
          lastTriggeredRef.current = triggerId;
          triggerAdhan(entry.key);
        }
      }
    }
  }, [now, schedule.entries, settings.alerts, triggerAdhan]);

  // Update Audio Volume dynamically
  useEffect(() => {
    audioControllerRef.current?.setVolume(settings.adhanVolume);
  }, [settings.adhanVolume]);

  const handleStopAdhan = useCallback(() => {
    audioControllerRef.current?.stop();
    setPreviewPlayingSlot(null);
    setAdhanOverlayState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleTogglePreviewAudio = useCallback(
    async (slot: AudioSlot) => {
      if (previewPlayingSlot === slot) {
        audioControllerRef.current?.stop();
        setPreviewPlayingSlot(null);
        return;
      }
      setPreviewPlayingSlot(slot);
      await audioControllerRef.current?.play(slot, settings.adhanVolume, () => {
        setPreviewPlayingSlot(null);
      });
    },
    [previewPlayingSlot, settings.adhanVolume]
  );

  const handleUploadAudio = useCallback(async (slot: AudioSlot, file: File) => {
    const meta = await saveAdhanAudio(slot, file);
    setAudioMeta((prev) => ({ ...prev, [slot]: meta }));
  }, []);

  const handleDeleteAudio = useCallback(
    async (slot: AudioSlot) => {
      if (previewPlayingSlot === slot) {
        audioControllerRef.current?.stop();
        setPreviewPlayingSlot(null);
      }
      await deleteAdhanAudio(slot);
      setAudioMeta((prev) => {
        const next = { ...prev };
        delete next[slot];
        return next;
      });
    },
    [previewPlayingSlot]
  );

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectCity = useCallback(
    (city: CityOption, suggestedMethod?: CalculationMethodId) => {
      setSettings((prev) => ({
        ...prev,
        city,
        calculationMethod: suggestedMethod ?? prev.calculationMethod,
      }));
    },
    []
  );

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen blocked
    }
  }, []);

  const handlePrayerCardSelect = useCallback(
    (entry: PrayerEntry) => {
      if (entry.isNext || entry.key === 'sunrise') {
        setActiveTab('notifications');
      } else {
        setActiveTab('notifications');
      }
    },
    []
  );

  // Android TV D-Pad / Keyboard Arrow Navigation
  useTvRemoteNavigation({
    onBack: () => {
      if (adhanOverlayState.isOpen) {
        handleStopAdhan();
      } else if (cityModalOpen) {
        setCityModalOpen(false);
      } else if (activeTab !== 'home') {
        setActiveTab('home');
      }
    },
  });

  return (
    <div
      className={`min-h-screen w-full relative flex flex-col text-[#F6F2E7] overflow-x-hidden ${
        activeTab === 'home' ? 'tv:h-dvh tv:overflow-hidden' : ''
      } ${settings.oledShift ? 'oled-shift-active' : ''}`}
    >
      {/* Ambient Islamic Geometric Lattice Background */}
      <IslamicLatticePattern className="fixed inset-0 w-full h-full opacity-80 z-0" />

      {/* Subtle Ambient Radial Glow */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(ellipse_at_top_left,rgba(212,175,55,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(14,72,58,0.45),transparent_55%)]"
      />

      {/* TOP BAR (Clean, 1-line, functional screensaver controls + brand title) */}
      <header className="relative z-20 w-full max-w-[1720px] mx-auto px-4 sm:px-6 tv:px-6 pt-2.5 pb-1.5 tv:pt-2.5 tv:pb-1.5 flex items-center justify-between gap-4 shrink-0">
        {/* Brand Zone */}
        <div className="flex items-center gap-2.5 shrink-0">
          <MosqueBrandEmblem className="w-8 h-8 tv:w-9 tv:h-9" />
          <h1 className="text-lg sm:text-xl tv:text-2xl font-bold text-[#F8E4A0] whitespace-nowrap">
            مواقيت الصلاة
          </h1>
        </div>

        {/* Functional Screensaver Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => handleUpdateSettings({ enableSound: !settings.enableSound })}
            className="min-h-[40px] min-w-[40px] tv:min-h-[42px] px-3 rounded-xl border border-[#D4AF37]/30 bg-[#07261F]/80 text-[#F3D478] hover:border-[#F3D478] flex items-center justify-center gap-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            aria-label={settings.enableSound ? 'كتم صوت الأذان' : 'تفعيل صوت الأذان'}
            title={settings.enableSound ? 'كتم صوت الأذان' : 'تفعيل صوت الأذان'}
          >
            {settings.enableSound ? (
              <Volume2 className="w-4 h-4 tv:w-5 tv:h-5" />
            ) : (
              <VolumeX className="w-4 h-4 tv:w-5 tv:h-5 text-[#8CA8A0]" />
            )}
            <span className="hidden md:inline whitespace-nowrap">
              {settings.enableSound ? 'الصوت مفعّل' : 'مكتوم'}
            </span>
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={handleToggleFullscreen}
            className="min-h-[40px] min-w-[40px] tv:min-h-[42px] px-3 rounded-xl border border-[#D4AF37]/30 bg-[#07261F]/80 text-[#F3D478] hover:border-[#F3D478] flex items-center justify-center gap-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'وضع شاشة التوقف الكاملة'}
            title={isFullscreen ? 'إنهاء ملء الشاشة' : 'وضع شاشة التوقف الكاملة'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 tv:w-5 tv:h-5" />
            ) : (
              <Maximize2 className="w-4 h-4 tv:w-5 tv:h-5" />
            )}
            <span className="hidden sm:inline whitespace-nowrap">
              {isFullscreen ? 'تصغير' : 'شاشة توقف'}
            </span>
          </button>
        </div>
      </header>

      {/* MAIN SHELL: Landscape TV Sidebar + Content Canvas */}
      <div className="relative z-10 flex-1 min-h-0 w-full max-w-[1720px] mx-auto px-3 sm:px-5 tv:px-6 pt-1 pb-20 tv:pb-3 flex flex-col tv:flex-row gap-3 tv:gap-4">
        {/* Right-Side Vertical Navigation Rail (Android TV & Desktop) */}
        <aside
          aria-label="القائمة الرئيسية"
          className="hidden tv:flex flex-col justify-center gap-2 w-40 lg:w-48 xl:w-52 shrink-0"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-tv-focusable="true"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] lg:min-h-[50px] w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5 text-sm lg:text-base font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-l from-[#F5D67B] to-[#D4A543] text-[#051E19] shadow-[0_0_24px_rgba(243,212,120,0.35)]'
                    : 'border border-[#D4AF37]/25 bg-[#07261F]/85 text-[#D8E2DE] hover:border-[#D4AF37]/60 hover:bg-[#0A3128]'
                }`}
              >
                <Icon className={`w-4 h-4 lg:w-5 lg:h-5 shrink-0 ${active ? 'text-[#051E19]' : 'text-[#D4AF37]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Primary Viewport Canvas */}
        <main className="flex-1 min-w-0 min-h-0 flex flex-col justify-center">
          {activeTab === 'home' && (
            <ScreensaverHome
              now={now}
              settings={settings}
              schedule={schedule}
              onOpenCityModal={() => setCityModalOpen(true)}
              onPrayerCardSelect={handlePrayerCardSelect}
            />
          )}

          {activeTab === 'qibla' && (
            <QiblaView
              city={settings.city}
              qiblaBearing={schedule.qiblaBearing}
              distanceToKaabaKm={schedule.distanceToKaabaKm}
              onOpenCityModal={() => setCityModalOpen(true)}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              settings={settings}
              audioMeta={audioMeta}
              isPreviewPlaying={previewPlayingSlot}
              onUpdateSettings={handleUpdateSettings}
              onUploadAudio={handleUploadAudio}
              onDeleteAudio={handleDeleteAudio}
              onTogglePreviewAudio={handleTogglePreviewAudio}
              onTriggerTestAdhan={() =>
                triggerAdhan(schedule.nextPrayer.isSunrise ? 'dhuhr' : schedule.nextPrayer.key)
              }
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              isFullscreen={isFullscreen}
              wakeLockSupported={wakeLockSupported}
              wakeLockActive={wakeLockActive}
              onUpdateSettings={handleUpdateSettings}
              onOpenCityModal={() => setCityModalOpen(true)}
              onToggleFullscreen={handleToggleFullscreen}
            />
          )}

          {activeTab === 'about' && <AboutView />}
        </main>
      </div>

      {/* ANDROID MOBILE BOTTOM TAB BAR (Thumb Zone, Compact <= 64px) */}
      <nav
        aria-label="التنقل السريع"
        className="tv:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#051D18]/95 backdrop-blur-md border-t border-[#D4AF37]/30 grid grid-cols-5 items-center px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-tv-focusable="true"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                active ? 'text-[#F8E4A0]' : 'text-[#9CB5AE]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[#F3D478]' : ''}`} />
              <span className="text-[11px] font-semibold whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Overlays */}
      <CityModal
        isOpen={cityModalOpen}
        currentCity={settings.city}
        onSelectCity={handleSelectCity}
        onClose={() => setCityModalOpen(false)}
      />

      <AdhanOverlay
        isOpen={adhanOverlayState.isOpen}
        prayerKey={adhanOverlayState.prayerKey}
        prayerNameAr={adhanOverlayState.prayerNameAr}
        cityNameAr={settings.city.nameAr}
        audioSource={adhanOverlayState.audioSource}
        showDua={settings.showAdhanDuaOverlay}
        onStop={handleStopAdhan}
      />
    </div>
  );
}
