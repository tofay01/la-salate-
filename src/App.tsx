import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Compass,
  Home,
  Info,
  Maximize2,
  Minimize2,
  Navigation,
  Pause,
  Play,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AboutView } from './components/AboutView';
import { AdhanOverlay, AdhanOverlayStage } from './components/AdhanOverlay';
import { BottomTicker } from './components/BottomTicker';
import { CityModal } from './components/CityModal';
import { BasmalaBanner, MosqueBrandEmblem } from './components/IslamicArtwork';
import { NotificationsView } from './components/NotificationsView';
import { QiblaView } from './components/QiblaView';
import { QuranModal } from './components/QuranModal';
import { ScreensaverHome } from './components/ScreensaverHome';
import { SettingsView } from './components/SettingsView';
import { CITIES } from './data/cities';
import { ADHAN_DUA } from './data/islamicContent';
import { buildSurahAudioUrl, QURAN_SURAHS } from './data/quranSurahs';
import { getCityDisplayName, resolveSystemLanguage, TRANSLATIONS } from './i18n/translations';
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
  getAdhanAudioRecord,
  getAllAdhanAudioMeta,
  playAdhanDuaAudio,
  saveAdhanAudio,
  setAdhanDuaVolume,
  stopAdhanDua,
} from './utils/audioStorage';
import { fetchNearbyMosques, reverseGeocodeResidence } from './utils/locationService';
import { computePrayerSchedule } from './utils/prayerService';
import { useTvRemoteNavigation } from './utils/tvNavigation';

const STORAGE_KEY = 'islamic_prayer_screensaver_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  city: CITIES[0], // Fallback until GPS resolves
  citySelectionMode: 'auto',
  language: 'auto',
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
  autoScreensaverMinutes: 5,
  quranAutoPlayOnScreensaver: true,
  quranReciterId: 'alafasy',
  quranSurahNumber: 1,
  quranVolume: 0.65,
  tickerFontFamily: 'Amiri',
  tickerFontSize: 'md',
  tickerTextColor: '#F6F2E7',
  tickerBgColor: '#041914',
};

function loadSavedSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      citySelectionMode: parsed.citySelectionMode ?? 'auto',
      language: parsed.language ?? 'auto',
      autoScreensaverMinutes:
        typeof parsed.autoScreensaverMinutes === 'number' ? parsed.autoScreensaverMinutes : 5,
      quranAutoPlayOnScreensaver: parsed.quranAutoPlayOnScreensaver ?? true,
      quranReciterId: parsed.quranReciterId || 'alafasy',
      quranSurahNumber: parsed.quranSurahNumber || 1,
      quranVolume: typeof parsed.quranVolume === 'number' ? parsed.quranVolume : 0.65,
      tickerFontFamily: parsed.tickerFontFamily || 'Amiri',
      tickerFontSize: parsed.tickerFontSize || 'md',
      tickerTextColor: parsed.tickerTextColor || '#F6F2E7',
      tickerBgColor: parsed.tickerBgColor || '#041914',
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

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSavedSettings);
  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [now, setNow] = useState<Date>(() => new Date());
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isScreensaverActive, setIsScreensaverActive] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('screensaver') === '1'
  );
  const [showScreensaverToast, setShowScreensaverToast] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [systemLocaleTick, setSystemLocaleTick] = useState(0);

  const [audioMeta, setAudioMeta] = useState<Partial<Record<AudioSlot, StoredAudioMeta>>>({});
  const [previewPlayingSlot, setPreviewPlayingSlot] = useState<AudioSlot | null>(null);
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [quranModalOpen, setQuranModalOpen] = useState(false);
  const [quranIsPlaying, setQuranIsPlaying] = useState(false);
  const [quranIsLoading, setQuranIsLoading] = useState(false);
  const [quranErrorMsg, setQuranErrorMsg] = useState<string | null>(null);
  const [adhanOverlayState, setAdhanOverlayState] = useState<{
    isOpen: boolean;
    prayerKey: PrayerKey;
    prayerName: string;
    audioSource: 'custom' | 'builtin-fajr' | 'builtin-regular' | 'chime' | 'silent';
    stage: AdhanOverlayStage;
  }>({
    isOpen: false,
    prayerKey: 'dhuhr',
    prayerName: 'الظهر',
    audioSource: 'chime',
    stage: 'adhan',
  });

  const audioControllerRef = useRef<AdhanAudioController | null>(null);
  const adhanSessionIdRef = useRef<number>(0);
  const adhanStageTimerRef = useRef<number | null>(null);
  const quranAudioRef = useRef<HTMLAudioElement | null>(null);
  const quranObjectUrlRef = useRef<string | null>(null);
  const activeQuranSourceKeyRef = useRef<string>('');
  const quranAutoStartedRef = useRef<boolean>(false);
  const lastTriggeredRef = useRef<string>('');
  const wakeLockSentinelRef = useRef<{ release: () => Promise<void> } | null>(null);
  const lastActivityAtRef = useRef<number>(Date.now());
  const screensaverEnteredAtRef = useRef<number>(0);
  const screensaverToastTimerRef = useRef<number | null>(null);
  const lastPointerPosRef = useRef<{ x: number; y: number }>({ x: -1, y: -1 });
  const wasNativeFullscreenRef = useRef<boolean>(false);

  if (!audioControllerRef.current) {
    audioControllerRef.current = new AdhanAudioController();
  }

  // Listen for OS/Browser language changes
  useEffect(() => {
    const onLangChange = () => setSystemLocaleTick((n) => n + 1);
    window.addEventListener('languagechange', onLangChange);
    return () => window.removeEventListener('languagechange', onLangChange);
  }, []);

  const resolvedLang = useMemo(
    () => resolveSystemLanguage(settings.language),
    [settings.language, systemLocaleTick]
  );
  const t = TRANSLATIONS[resolvedLang];
  const cityLabel = getCityDisplayName(settings.city, resolvedLang);

  // Sync HTML lang, dir, and document title
  useEffect(() => {
    document.documentElement.lang = resolvedLang;
    document.documentElement.dir = resolvedLang === 'ar' ? 'rtl' : 'ltr';
    document.title = t.appTitle;
  }, [resolvedLang, t.appTitle]);

  // Sync Bottom Ticker CSS variables (Arabic font, size, text color, background color)
  useEffect(() => {
    const root = document.documentElement;
    const sizeMap = {
      sm: '14px',
      md: '17px',
      lg: '20px',
      xl: '24px',
    };
    root.style.setProperty('--ticker-font', `'${settings.tickerFontFamily}', 'Amiri', serif`);
    root.style.setProperty('--ticker-size', sizeMap[settings.tickerFontSize] || '17px');
    root.style.setProperty('--ticker-color', settings.tickerTextColor || '#F6F2E7');
    root.style.setProperty('--ticker-bg', settings.tickerBgColor || '#041914');
  }, [
    settings.tickerFontFamily,
    settings.tickerFontSize,
    settings.tickerTextColor,
    settings.tickerBgColor,
  ]);

  const navItems: { id: NavTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] =
    useMemo(
      () => [
        { id: 'home', label: t.nav.home, icon: Home },
        { id: 'qibla', label: t.nav.qibla, icon: Compass },
        { id: 'notifications', label: t.nav.notifications, icon: Bell },
        { id: 'settings', label: t.nav.settings, icon: Settings },
        { id: 'about', label: t.nav.about, icon: Info },
      ],
      [t.nav]
    );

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

  // Automatic Geolocation on startup when mode is 'auto' (resolves city + nearest mosque)
  useEffect(() => {
    if (settings.citySelectionMode !== 'auto') return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;

    let cancelled = false;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (cancelled) return;
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;
        let resolvedCity = await reverseGeocodeResidence(lat, lng, resolvedLang);
        if (cancelled) return;
        try {
          const nearby = await fetchNearbyMosques(lat, lng, resolvedLang);
          if (!cancelled && nearby.length > 0) {
            const nearest = nearby[0];
            resolvedCity = {
              ...resolvedCity,
              latitude: nearest.latitude,
              longitude: nearest.longitude,
              mosqueName: nearest.name,
              mosqueDistanceM: nearest.distanceM,
            };
          }
        } catch {
          // Keep resolved city coordinates cleanly if Overpass is unreachable
        }
        if (cancelled) return;

        setSettings((prev) => ({
          ...prev,
          city: resolvedCity,
          citySelectionMode: 'auto',
          calculationMethod: resolvedCity.defaultMethod,
        }));
      },
      () => {
        // Silently keep fallback/saved city if denied
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );

    return () => {
      cancelled = true;
    };
  }, [settings.citySelectionMode, resolvedLang]);

  // Live clock 1-second tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const audioMetaRef = useRef(audioMeta);
  audioMetaRef.current = audioMeta;
  const playErrorMsgRef = useRef(t.quran.playError);
  playErrorMsgRef.current = t.quran.playError;
  const isScreensaverActiveRef = useRef(isScreensaverActive);
  isScreensaverActiveRef.current = isScreensaverActive;
  const adhanOpenRef = useRef(adhanOverlayState.isOpen);
  adhanOpenRef.current = adhanOverlayState.isOpen;
  const quranModalOpenRef = useRef(quranModalOpen);
  quranModalOpenRef.current = quranModalOpen;

  const pauseQuran = useCallback(() => {
    const audio = quranAudioRef.current;
    if (audio) {
      audio.pause();
    }
    quranAutoStartedRef.current = false;
    setQuranIsPlaying(false);
    setQuranIsLoading(false);
  }, []);

  const ensureQuranAudio = useCallback(() => {
    if (quranAudioRef.current) return quranAudioRef.current;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.onplaying = () => {
      setQuranIsPlaying(true);
      setQuranIsLoading(false);
      setQuranErrorMsg(null);
    };
    audio.onwaiting = () => {
      setQuranIsLoading(true);
    };
    audio.oncanplay = () => {
      setQuranIsLoading(false);
    };
    audio.onpause = () => {
      setQuranIsPlaying(false);
    };
    audio.onerror = () => {
      setQuranIsPlaying(false);
      setQuranIsLoading(false);
      setQuranErrorMsg(playErrorMsgRef.current);
    };
    quranAudioRef.current = audio;
    return audio;
  }, []);

  const startQuran = useCallback(
    async (
      overrideReciterId?: string,
      overrideSurahNumber?: number,
      fromScreensaver = false,
      forceResetSource = false
    ) => {
      const audio = ensureQuranAudio();
      const s = settingsRef.current;
      const reciterId = overrideReciterId ?? s.quranReciterId;
      const surahNumber = overrideSurahNumber ?? s.quranSurahNumber;
      const localMeta = audioMetaRef.current.quran;

      // Pause any Adhan preview before starting Quran
      audioControllerRef.current?.stop();
      setPreviewPlayingSlot(null);

      quranAutoStartedRef.current = fromScreensaver;
      audio.volume = Math.max(0, Math.min(1, s.quranVolume));
      setQuranErrorMsg(null);

      audio.onended = () => {
        if (audioMetaRef.current.quran) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
          return;
        }
        const currSurah = settingsRef.current.quranSurahNumber;
        const nextSurah = (currSurah % 114) + 1;
        setSettings((prev) => ({ ...prev, quranSurahNumber: nextSurah }));
        startQuran(settingsRef.current.quranReciterId, nextSurah, quranAutoStartedRef.current, true);
      };

      const sourceKey = localMeta
        ? `local:${localMeta.updatedAt}:${localMeta.name}`
        : `remote:${reciterId}:${surahNumber}`;

      if (!forceResetSource && activeQuranSourceKeyRef.current === sourceKey && audio.src) {
        try {
          setQuranIsLoading(true);
          await audio.play();
        } catch {
          setQuranIsLoading(false);
          setQuranIsPlaying(false);
          setQuranErrorMsg(playErrorMsgRef.current);
        }
        return;
      }

      if (quranObjectUrlRef.current) {
        URL.revokeObjectURL(quranObjectUrlRef.current);
        quranObjectUrlRef.current = null;
      }

      try {
        setQuranIsLoading(true);
        if (localMeta) {
          const rec = await getAdhanAudioRecord('quran');
          if (rec?.blob) {
            const url = URL.createObjectURL(rec.blob);
            quranObjectUrlRef.current = url;
            audio.src = url;
          } else {
            audio.src = buildSurahAudioUrl(reciterId, surahNumber);
          }
        } else {
          audio.src = buildSurahAudioUrl(reciterId, surahNumber);
        }

        activeQuranSourceKeyRef.current = sourceKey;
        audio.load();
        await audio.play();
      } catch {
        setQuranIsLoading(false);
        setQuranIsPlaying(false);
        setQuranErrorMsg(playErrorMsgRef.current);
      }
    },
    [ensureQuranAudio]
  );

  // Sync Quran volume live
  useEffect(() => {
    if (quranAudioRef.current) {
      quranAudioRef.current.volume = Math.max(0, Math.min(1, settings.quranVolume));
    }
  }, [settings.quranVolume]);

  // Switch stream immediately if reciter changes while Quran is playing
  useEffect(() => {
    if (!quranIsPlaying || audioMeta.quran) return;
    const expectedKey = `remote:${settings.quranReciterId}:${settings.quranSurahNumber}`;
    if (activeQuranSourceKeyRef.current && activeQuranSourceKeyRef.current !== expectedKey) {
      startQuran(settings.quranReciterId, settings.quranSurahNumber, quranAutoStartedRef.current, true);
    }
  }, [settings.quranReciterId, settings.quranSurahNumber, quranIsPlaying, audioMeta.quran, startQuran]);

  // Cleanup Quran & Adhan Dua audio on unmount
  useEffect(() => {
    return () => {
      if (adhanStageTimerRef.current !== null) {
        window.clearTimeout(adhanStageTimerRef.current);
        adhanStageTimerRef.current = null;
      }
      stopAdhanDua();
      if (quranAudioRef.current) {
        quranAudioRef.current.pause();
        quranAudioRef.current = null;
      }
      if (quranObjectUrlRef.current) {
        URL.revokeObjectURL(quranObjectUrlRef.current);
        quranObjectUrlRef.current = null;
      }
    };
  }, []);

  const enterScreensaverMode = useCallback(
    (tryBrowserFullscreen = true) => {
      screensaverEnteredAtRef.current = Date.now();
      setCityModalOpen(false);
      setQuranModalOpen(false);
      setActiveTab('home');
      setIsScreensaverActive(true);
      setShowScreensaverToast(true);

      if (screensaverToastTimerRef.current !== null) {
        window.clearTimeout(screensaverToastTimerRef.current);
      }
      screensaverToastTimerRef.current = window.setTimeout(() => {
        setShowScreensaverToast(false);
        screensaverToastTimerRef.current = null;
      }, 3800);

      if (
        settingsRef.current.quranAutoPlayOnScreensaver &&
        !adhanOpenRef.current &&
        (!quranAudioRef.current || quranAudioRef.current.paused)
      ) {
        startQuran(undefined, undefined, true);
      }

      if (tryBrowserFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    },
    [startQuran]
  );

  const exitScreensaverMode = useCallback(() => {
    lastActivityAtRef.current = Date.now();
    setIsScreensaverActive(false);
    setShowScreensaverToast(false);
    if (screensaverToastTimerRef.current !== null) {
      window.clearTimeout(screensaverToastTimerRef.current);
      screensaverToastTimerRef.current = null;
    }

    if (quranAutoStartedRef.current) {
      pauseQuran();
    }

    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [pauseQuran]);

  // Track Fullscreen changes & sync True Screensaver Mode
  useEffect(() => {
    const handleFsChange = () => {
      const fsActive = Boolean(document.fullscreenElement);
      setIsFullscreen(fsActive);
      if (fsActive) {
        wasNativeFullscreenRef.current = true;
        if (!isScreensaverActiveRef.current) {
          enterScreensaverMode(false);
        }
      } else {
        if (wasNativeFullscreenRef.current && isScreensaverActiveRef.current) {
          exitScreensaverMode();
        }
        wasNativeFullscreenRef.current = false;
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, [enterScreensaverMode, exitScreensaverMode]);

  // True 5-Minute Automatic Idle Screensaver + Instant Wake on Explicit Interaction
  useEffect(() => {
    const handleExplicitWake = (e: Event) => {
      lastActivityAtRef.current = Date.now();
      if (
        isScreensaverActiveRef.current &&
        !adhanOpenRef.current &&
        Date.now() - screensaverEnteredAtRef.current > 1200
      ) {
        e.preventDefault();
        e.stopPropagation();
        exitScreensaverMode();
      }
    };

    const onWheel = () => {
      lastActivityAtRef.current = Date.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      // Only reset the idle countdown while NOT in screensaver mode (never let cursor jitter exit screensaver!)
      if (isScreensaverActiveRef.current) return;
      const prev = lastPointerPosRef.current;
      if (prev.x < 0) {
        lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        return;
      }
      const delta = Math.abs(e.clientX - prev.x) + Math.abs(e.clientY - prev.y);
      if (delta > 18) {
        lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        lastActivityAtRef.current = Date.now();
      }
    };

    window.addEventListener('keydown', handleExplicitWake, true);
    window.addEventListener('pointerdown', handleExplicitWake, true);
    window.addEventListener('touchstart', handleExplicitWake, true);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const idleInterval = window.setInterval(() => {
      const mins = settingsRef.current.autoScreensaverMinutes;
      if (
        !isScreensaverActiveRef.current &&
        mins > 0 &&
        !adhanOpenRef.current &&
        !quranModalOpenRef.current &&
        document.visibilityState === 'visible'
      ) {
        const idleMs = Date.now() - lastActivityAtRef.current;
        if (idleMs >= mins * 60 * 1000) {
          enterScreensaverMode(true);
        }
      }
    }, 3000);

    return () => {
      window.removeEventListener('keydown', handleExplicitWake, true);
      window.removeEventListener('pointerdown', handleExplicitWake, true);
      window.removeEventListener('touchstart', handleExplicitWake, true);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.clearInterval(idleInterval);
      if (screensaverToastTimerRef.current !== null) {
        window.clearTimeout(screensaverToastTimerRef.current);
        screensaverToastTimerRef.current = null;
      }
    };
  }, [enterScreensaverMode, exitScreensaverMode]);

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
        settings.use24Hour,
        resolvedLang
      ),
    [now, settings.city, settings.calculationMethod, settings.madhab, settings.use24Hour, resolvedLang]
  );

  const clearAdhanStageTimer = useCallback(() => {
    if (adhanStageTimerRef.current !== null) {
      window.clearTimeout(adhanStageTimerRef.current);
      adhanStageTimerRef.current = null;
    }
  }, []);

  const startDuaStage = useCallback(
    (sessionId: number) => {
      if (adhanSessionIdRef.current !== sessionId) return;
      const duaStartedAt = Date.now();
      setAdhanOverlayState((prev) => (prev.isOpen ? { ...prev, stage: 'dua' } : prev));

      const scheduleAdhkarAfterMinimumDua = () => {
        const remainingMinMs = Math.max(0, 7000 - (Date.now() - duaStartedAt));
        clearAdhanStageTimer();
        adhanStageTimerRef.current = window.setTimeout(() => {
          if (adhanSessionIdRef.current !== sessionId) return;
          setAdhanOverlayState((prev) => (prev.isOpen ? { ...prev, stage: 'adhkar' } : prev));
        }, remainingMinMs);
      };

      if (settingsRef.current.enableSound) {
        playAdhanDuaAudio(
          settingsRef.current.adhanVolume,
          scheduleAdhkarAfterMinimumDua,
          ADHAN_DUA.mainDua
        );
      } else {
        clearAdhanStageTimer();
        adhanStageTimerRef.current = window.setTimeout(() => {
          if (adhanSessionIdRef.current !== sessionId) return;
          setAdhanOverlayState((prev) => (prev.isOpen ? { ...prev, stage: 'adhkar' } : prev));
        }, 8000);
      }
    },
    [clearAdhanStageTimer]
  );

  // Trigger Adhan Playback & Overlay (Adhan -> Immediate Post-Adhan Dua -> Post-Prayer Adhkar)
  const triggerAdhan = useCallback(
    async (prayerKey: PrayerKey) => {
      const isFridayDhuhr = prayerKey === 'dhuhr' && new Date().getDay() === 5;
      const prayerName = isFridayDhuhr ? t.home.jumuahTitle : t.prayers[prayerKey];
      const slot: AudioSlot = prayerKey === 'fajr' ? 'fajr' : 'regular';
      const sessionId = ++adhanSessionIdRef.current;

      // Pause Quran recitation and any prior Adhan Dua / stage timers so Adhan plays clearly
      clearAdhanStageTimer();
      pauseQuran();
      stopAdhanDua();
      setPreviewPlayingSlot(null);

      const enterDuaStage = () => startDuaStage(sessionId);

      const finishSunrise = () => {
        if (adhanSessionIdRef.current !== sessionId) return;
        clearAdhanStageTimer();
        audioControllerRef.current?.stop();
        stopAdhanDua();
        setAdhanOverlayState((prev) => ({ ...prev, isOpen: false, stage: 'adhan' }));
      };

      let source: 'custom' | 'builtin-fajr' | 'builtin-regular' | 'chime' | 'silent' = 'silent';
      if (settings.enableSound && audioControllerRef.current) {
        if (prayerKey === 'sunrise') {
          source = audioControllerRef.current.playChime(settings.adhanVolume, finishSunrise);
        } else {
          source = await audioControllerRef.current.play(slot, settings.adhanVolume, enterDuaStage);
        }
      }

      setAdhanOverlayState({
        isOpen: true,
        prayerKey,
        prayerName,
        audioSource: source,
        stage: 'adhan',
      });

      if (source === 'silent') {
        clearAdhanStageTimer();
        if (prayerKey === 'sunrise') {
          adhanStageTimerRef.current = window.setTimeout(finishSunrise, 6000);
        } else {
          adhanStageTimerRef.current = window.setTimeout(enterDuaStage, 4500);
        }
      }

      if (
        settings.enableNotifications &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          const fullPlace = cityLabel.mosqueName
            ? `${cityLabel.mosqueName} · ${cityLabel.name}`
            : cityLabel.name;
          new Notification(
            prayerKey === 'sunrise'
              ? `${t.adhanOverlay.sunriseNow} — ${fullPlace}`
              : `${t.adhanOverlay.adhanNow(prayerName)} — ${fullPlace}`
          );
        } catch {
          // Ignore notification failure on TV browsers
        }
      }
    },
    [
      t.prayers,
      t.home.jumuahTitle,
      t.adhanOverlay,
      settings.enableSound,
      settings.adhanVolume,
      settings.enableNotifications,
      cityLabel.name,
      cityLabel.mosqueName,
      clearAdhanStageTimer,
      pauseQuran,
      startDuaStage,
    ]
  );

  // Automatic Prayer Time Checker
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

  useEffect(() => {
    audioControllerRef.current?.setVolume(settings.adhanVolume);
    setAdhanDuaVolume(settings.adhanVolume);
  }, [settings.adhanVolume]);

  const handleAdvanceToDua = useCallback(() => {
    const sessionId = ++adhanSessionIdRef.current;
    clearAdhanStageTimer();
    audioControllerRef.current?.stop();
    stopAdhanDua();
    startDuaStage(sessionId);
  }, [clearAdhanStageTimer, startDuaStage]);

  const handleAdvanceToAdhkar = useCallback(() => {
    adhanSessionIdRef.current += 1;
    clearAdhanStageTimer();
    audioControllerRef.current?.stop();
    stopAdhanDua();
    setAdhanOverlayState((prev) => (prev.isOpen ? { ...prev, stage: 'adhkar' } : prev));
  }, [clearAdhanStageTimer]);

  const handleStopAdhan = useCallback(() => {
    lastActivityAtRef.current = Date.now();
    adhanSessionIdRef.current += 1;
    clearAdhanStageTimer();
    audioControllerRef.current?.stop();
    stopAdhanDua();
    setPreviewPlayingSlot(null);
    setAdhanOverlayState((prev) => ({ ...prev, isOpen: false, stage: 'adhan' }));
  }, [clearAdhanStageTimer]);

  const handleTogglePreviewAudio = useCallback(
    async (slot: AudioSlot) => {
      if (previewPlayingSlot === slot) {
        audioControllerRef.current?.stop();
        setPreviewPlayingSlot(null);
        return;
      }
      pauseQuran();
      setPreviewPlayingSlot(slot);
      await audioControllerRef.current?.play(slot, settings.adhanVolume, () => {
        setPreviewPlayingSlot(null);
      });
    },
    [previewPlayingSlot, settings.adhanVolume, pauseQuran]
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
        citySelectionMode: city.isCustomGps ? 'auto' : 'manual',
        calculationMethod: suggestedMethod ?? prev.calculationMethod,
      }));
    },
    []
  );

  const handleQuickGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setCityModalOpen(true);
      return;
    }
    setGpsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;
        let resolvedCity = await reverseGeocodeResidence(lat, lng, resolvedLang);
        try {
          const nearby = await fetchNearbyMosques(lat, lng, resolvedLang);
          if (nearby.length > 0) {
            const nearest = nearby[0];
            resolvedCity = {
              ...resolvedCity,
              latitude: nearest.latitude,
              longitude: nearest.longitude,
              mosqueName: nearest.name,
              mosqueDistanceM: nearest.distanceM,
            };
          }
        } catch {
          // Fallback silently to resolved city coordinates
        }
        setSettings((prev) => ({
          ...prev,
          city: resolvedCity,
          citySelectionMode: 'auto',
          calculationMethod: resolvedCity.defaultMethod,
        }));
        setGpsDetecting(false);
      },
      () => {
        setGpsDetecting(false);
        setCityModalOpen(true);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [resolvedLang]);

  const handleToggleFullscreen = useCallback(() => {
    if (isScreensaverActiveRef.current || document.fullscreenElement) {
      exitScreensaverMode();
    } else {
      enterScreensaverMode(true);
    }
  }, [enterScreensaverMode, exitScreensaverMode]);

  const handleToggleQuranPlay = useCallback(() => {
    if (quranIsPlaying) {
      pauseQuran();
    } else {
      startQuran(undefined, undefined, false);
    }
  }, [quranIsPlaying, pauseQuran, startQuran]);

  const handleSelectSurah = useCallback(
    (surahNumber: number) => {
      setSettings((prev) => ({ ...prev, quranSurahNumber: surahNumber }));
      startQuran(settingsRef.current.quranReciterId, surahNumber, false, true);
    },
    [startQuran]
  );

  const handlePrevSurah = useCallback(() => {
    const prev = settingsRef.current.quranSurahNumber <= 1 ? 114 : settingsRef.current.quranSurahNumber - 1;
    handleSelectSurah(prev);
  }, [handleSelectSurah]);

  const handleNextSurah = useCallback(() => {
    const next = (settingsRef.current.quranSurahNumber % 114) + 1;
    handleSelectSurah(next);
  }, [handleSelectSurah]);

  const handleUploadLocalQuran = useCallback(
    async (file: File) => {
      const meta = await saveAdhanAudio('quran', file);
      setAudioMeta((prev) => ({ ...prev, quran: meta }));
      activeQuranSourceKeyRef.current = '';
      if (quranIsPlaying) {
        startQuran(undefined, undefined, false, true);
      }
    },
    [quranIsPlaying, startQuran]
  );

  const handleDeleteLocalQuran = useCallback(async () => {
    await deleteAdhanAudio('quran');
    setAudioMeta((prev) => {
      const next = { ...prev };
      delete next.quran;
      return next;
    });
    activeQuranSourceKeyRef.current = '';
    if (quranIsPlaying) {
      pauseQuran();
    }
  }, [quranIsPlaying, pauseQuran]);

  const handlePrayerCardSelect = useCallback((_entry: PrayerEntry) => {
    setActiveTab('notifications');
  }, []);

  useTvRemoteNavigation({
    onBack: () => {
      if (adhanOverlayState.isOpen) {
        handleStopAdhan();
      } else if (isScreensaverActive) {
        exitScreensaverMode();
      } else if (quranModalOpen) {
        setQuranModalOpen(false);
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
        isScreensaverActive
          ? 'fixed inset-0 z-40 h-dvh overflow-y-auto tv:overflow-hidden bg-[#041814]'
          : activeTab === 'home'
          ? 'tv:h-dvh tv:overflow-hidden'
          : ''
      } ${settings.oledShift || isScreensaverActive ? 'oled-shift-active' : ''}`}
    >
      <img
        src="/assets/aistudio/Dark_Green_Zellige_Starburst_Mosaic_6f64dc49.png"
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-full h-full object-cover opacity-25 z-0 pointer-events-none select-none"
      />

      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 bg-[linear-gradient(180deg,rgba(5,36,28,0.74)_0%,rgba(6,44,34,0.70)_50%,rgba(4,26,20,0.80)_100%)]"
      />

      {/* PURE SCREENSAVER TOP BAR (ZERO CONTROLS CLUTTER + BRIEF CONFIRMATION TOAST) */}
      {isScreensaverActive ? (
        <header className="relative z-20 w-full max-w-[1720px] mx-auto px-3 sm:px-5 tv:px-6 pt-1.5 tv:pt-[clamp(0.35rem,0.9dvh,0.7rem)] pb-0.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <MosqueBrandEmblem className="w-[44px] h-[44px] sm:w-[54px] sm:h-[54px] tv:w-[clamp(3rem,7.2dvh,4.75rem)] tv:h-[clamp(3rem,7.2dvh,4.75rem)]" />
            <h1 className="text-sm sm:text-base tv:text-[clamp(0.95rem,2dvh,1.4rem)] font-bold text-[#F8E4A0] whitespace-nowrap">
              {t.appTitle}
            </h1>
          </div>

          <BasmalaBanner
            className="w-[180px] sm:w-[240px] lg:w-[280px]"
            textClassName="text-[clamp(0.85rem,1.4vw,1.25rem)] tv:text-[clamp(0.9rem,2.1dvh,1.25rem)]"
          />

          <button
            type="button"
            onClick={exitScreensaverMode}
            className="px-2.5 py-1 rounded-xl border border-[#F3D478]/45 bg-[#051E19]/75 text-[11px] sm:text-xs font-semibold text-[#F3D478]/85 hover:opacity-100 opacity-65 transition-opacity cursor-pointer whitespace-nowrap"
          >
            {t.settings.screensaverActiveBadge}
          </button>

          {showScreensaverToast && (
            <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-2 rounded-2xl border-2 border-[#FFF1B8] bg-[#06241D]/95 text-xs sm:text-sm font-bold text-[#FFF4CC] shadow-[0_0_24px_rgba(243,212,120,0.45)] pointer-events-none whitespace-nowrap">
              {t.settings.screensaverEnteredToast}
            </div>
          )}
        </header>
      ) : (
        <>
          {/* MOBILE BASMALA BANNER */}
          <div className="tv:hidden relative z-20 w-full px-3 pt-2 pb-0.5 flex items-center justify-center shrink-0 pointer-events-none">
            <BasmalaBanner
              className="w-[min(86vw,310px)]"
              textClassName="text-[clamp(1.05rem,4.6vw,1.4rem)]"
            />
          </div>

          {/* TOP ACTION BAR (APP TITLE · BASMALA + HORIZONTAL TASKBAR · GPS & CONTROLS) */}
          <header className="relative z-20 w-full max-w-[1720px] mx-auto px-3 sm:px-5 tv:px-5 pt-1 tv:pt-[clamp(0.35rem,0.9dvh,0.65rem)] pb-1 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
              <MosqueBrandEmblem className="w-[68px] h-[68px] sm:w-[82px] sm:h-[82px] tv:w-[clamp(4.75rem,11.5dvh,7.5rem)] tv:h-[clamp(4.75rem,11.5dvh,7.5rem)]" />
              <h1 className="text-base sm:text-lg tv:text-[clamp(1rem,2.2dvh,1.6rem)] font-bold text-[#F8E4A0] whitespace-nowrap">
                {t.appTitle}
              </h1>
            </div>

        {/* Center Stack: Basmala Banner Directly Above & Proportional to Horizontal Taskbar */}
        <div className="hidden tv:flex flex-col items-center justify-center gap-1 shrink-0">
          <BasmalaBanner
            className="w-[248px] lg:w-[272px] xl:w-[298px]"
            textClassName="text-[clamp(0.95rem,1.45vw,1.28rem)] tv:text-[clamp(0.92rem,2.2dvh,1.3rem)]"
          />

          <nav
            aria-label="Main Navigation"
            className="flex items-center justify-center gap-2 lg:gap-2.5 shrink-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-tv-focusable="true"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                  aria-label={item.label}
                  title={item.label}
                  className={`h-10 w-10 lg:h-11 lg:w-11 xl:h-12 xl:w-12 rounded-2xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                    active
                      ? 'border-[#FFF1B8] bg-gradient-to-l from-[#F5D67B] to-[#D4A543] text-[#051E19] shadow-[0_0_20px_rgba(243,212,120,0.45)]'
                      : 'border-[#F3D478]/85 bg-[#07261F]/85 text-[#F6F2E7] hover:border-[#FFF1B8] hover:bg-[#0A3128] shadow-[0_0_12px_rgba(243,212,120,0.16)]'
                  }`}
                >
                  <Icon className={`w-5 h-5 lg:w-6 lg:h-6 shrink-0 ${active ? 'text-[#051E19]' : 'text-[#D4AF37]'}`} />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Quick GPS Location Button next to Holy Quran Controls */}
          <button
            type="button"
            data-tv-focusable="true"
            onClick={handleQuickGps}
            disabled={gpsDetecting}
            className={`min-h-[40px] min-w-[40px] tv:min-h-[42px] px-3 rounded-xl border-2 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 ${
              settings.city.isCustomGps
                ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#FFF4CC] shadow-[0_0_16px_rgba(248,228,160,0.35)]'
                : 'border-[#F3D478] bg-[#07261F]/85 text-[#F3D478] hover:border-[#FFF1B8] shadow-[0_0_12px_rgba(243,212,120,0.2)]'
            }`}
            aria-label={t.gpsBtn}
            title={cityLabel.name}
          >
            <Navigation className={`w-4 h-4 tv:w-5 tv:h-5 shrink-0 ${gpsDetecting ? 'animate-spin' : ''}`} />
            <span className="whitespace-nowrap">
              {gpsDetecting ? t.gpsDetecting : t.gpsBtn}
            </span>
          </button>

          {/* Optional Quran Recitation Quick Toggle & Player Opener */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={handleToggleQuranPlay}
              className={`min-h-[40px] min-w-[40px] tv:min-h-[42px] px-2.5 rounded-xl border-2 flex items-center justify-center transition-colors cursor-pointer ${
                quranIsPlaying
                  ? 'border-[#FFF1B8] bg-[#D4AF37]/30 text-[#FFF4CC] shadow-[0_0_18px_rgba(248,228,160,0.4)]'
                  : 'border-[#F3D478] bg-[#07261F]/85 text-[#F3D478] hover:border-[#FFF1B8] shadow-[0_0_12px_rgba(243,212,120,0.2)]'
              }`}
              aria-label={quranIsPlaying ? t.quranQuickPause : t.quranQuickPlay}
              title={quranIsPlaying ? t.quranQuickPause : t.quranQuickPlay}
            >
              {quranIsPlaying ? (
                <Pause className="w-4 h-4 tv:w-5 tv:h-5" />
              ) : (
                <Play className="w-4 h-4 tv:w-5 tv:h-5" />
              )}
            </button>

            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => setQuranModalOpen(true)}
              className={`min-h-[40px] min-w-[40px] tv:min-h-[42px] px-3 rounded-xl border-2 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                quranIsPlaying
                  ? 'border-[#FFF1B8] bg-[#0B392F]/90 text-[#FFF4CC] shadow-[0_0_16px_rgba(248,228,160,0.35)]'
                  : 'border-[#F3D478] bg-[#07261F]/85 text-[#F3D478] hover:border-[#FFF1B8] shadow-[0_0_12px_rgba(243,212,120,0.2)]'
              }`}
              aria-label={t.quranBtn}
              title={t.quranBtn}
            >
              <BookOpen className="w-4 h-4 tv:w-5 tv:h-5 shrink-0" />
              <span className="hidden lg:inline whitespace-nowrap">
                {quranIsPlaying && !audioMeta.quran
                  ? (() => {
                      const s = QURAN_SURAHS.find((item) => item.number === settings.quranSurahNumber);
                      if (!s) return t.quranBtn;
                      return resolvedLang === 'ar' ? `سورة ${s.nameAr}` : s.nameEn;
                    })()
                  : t.quranBtn}
              </span>
            </button>
          </div>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => handleUpdateSettings({ enableSound: !settings.enableSound })}
            className="min-h-[40px] min-w-[40px] tv:min-h-[42px] px-2.5 xl:px-3 rounded-xl border-2 border-[#F3D478] bg-[#07261F]/85 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center gap-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer shadow-[0_0_12px_rgba(243,212,120,0.2)]"
            aria-label={settings.enableSound ? t.muteLabel : t.unmuteLabel}
            title={settings.enableSound ? t.muteLabel : t.unmuteLabel}
          >
            {settings.enableSound ? (
              <Volume2 className="w-4 h-4 tv:w-5 tv:h-5" />
            ) : (
              <VolumeX className="w-4 h-4 tv:w-5 tv:h-5 text-[#8CA8A0]" />
            )}
            <span className="hidden xl:inline whitespace-nowrap">
              {settings.enableSound ? t.soundOn : t.soundMuted}
            </span>
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={handleToggleFullscreen}
            className="min-h-[40px] min-w-[40px] tv:min-h-[42px] px-2.5 xl:px-3 rounded-xl border-2 border-[#F3D478] bg-[#07261F]/85 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center gap-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer shadow-[0_0_12px_rgba(243,212,120,0.2)]"
            aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}
            title={isFullscreen ? t.exitFullscreen : t.fullscreen}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 tv:w-5 tv:h-5" />
            ) : (
              <Maximize2 className="w-4 h-4 tv:w-5 tv:h-5" />
            )}
            <span className="hidden xl:inline whitespace-nowrap">
              {isFullscreen ? t.exitFullscreen : t.fullscreen}
            </span>
          </button>
        </div>
      </header>
        </>
      )}

      {/* MAIN SHELL */}
      <div
        className={`relative z-10 flex-1 min-h-0 w-full max-w-[1720px] mx-auto px-3 sm:px-5 tv:px-5 pt-1 flex flex-col ${
          isScreensaverActive
            ? 'pb-11 tv:pb-1.5'
            : activeTab === 'home'
            ? 'pb-24 tv:pb-1.5'
            : 'pb-24 tv:pb-16'
        }`}
      >
        <main
          className={`flex-1 min-w-0 min-h-0 flex flex-col ${
            activeTab === 'home' ? 'justify-center' : 'justify-start'
          }`}
        >
          <div
            className={
              activeTab === 'home'
                ? 'w-full tv:h-full flex flex-col justify-center'
                : 'hidden'
            }
            aria-hidden={activeTab !== 'home'}
          >
            <ScreensaverHome
              now={now}
              lang={resolvedLang}
              settings={settings}
              schedule={schedule}
              isActive={activeTab === 'home'}
              onOpenCityModal={() => setCityModalOpen(true)}
              onPrayerCardSelect={handlePrayerCardSelect}
            />
          </div>

          {activeTab === 'qibla' && (
            <QiblaView
              lang={resolvedLang}
              city={settings.city}
              qiblaBearing={schedule.qiblaBearing}
              distanceToKaabaKm={schedule.distanceToKaabaKm}
              onOpenCityModal={() => setCityModalOpen(true)}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              lang={resolvedLang}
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
              onTriggerTestFajrAdhan={() => triggerAdhan('fajr')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              lang={resolvedLang}
              settings={settings}
              isFullscreen={isFullscreen || isScreensaverActive}
              wakeLockSupported={wakeLockSupported}
              wakeLockActive={wakeLockActive}
              onUpdateSettings={handleUpdateSettings}
              onOpenCityModal={() => setCityModalOpen(true)}
              onToggleFullscreen={handleToggleFullscreen}
            />
          )}

          {activeTab === 'about' && <AboutView lang={resolvedLang} />}
        </main>
      </div>

      {/* ANIMATED BOTTOM TICKER FOR AD'IYAH & HADITHS */}
      <BottomTicker lang={resolvedLang} isScreensaver={isScreensaverActive} />

      {/* MOBILE BOTTOM TAB BAR */}
      {!isScreensaverActive && (
        <nav
          aria-label="Quick Navigation"
          className="tv:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#051D18]/95 backdrop-blur-md border-t-2 border-[#F3D478] grid grid-cols-5 items-center gap-1.5 px-2"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-tv-focusable="true"
                onClick={() => setActiveTab(item.id)}
                aria-label={item.label}
                title={item.label}
                className={`min-h-[46px] flex items-center justify-center rounded-xl border-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.32)]'
                    : 'border-[#F3D478]/65 bg-[#07261F]/75 text-[#B7C9C3]'
                }`}
              >
                <Icon className={`w-6 h-6 ${active ? 'text-[#FFF1B8]' : 'text-[#D4AF37]'}`} />
              </button>
            );
          })}
        </nav>
      )}

      {/* Modals & Overlays */}
      <CityModal
        isOpen={cityModalOpen}
        lang={resolvedLang}
        currentCity={settings.city}
        onSelectCity={handleSelectCity}
        onClose={() => setCityModalOpen(false)}
      />

      <QuranModal
        isOpen={quranModalOpen}
        lang={resolvedLang}
        settings={settings}
        isPlaying={quranIsPlaying}
        isLoading={quranIsLoading}
        errorMsg={quranErrorMsg}
        localQuranMeta={audioMeta.quran}
        onUpdateSettings={handleUpdateSettings}
        onTogglePlay={handleToggleQuranPlay}
        onPrevSurah={handlePrevSurah}
        onNextSurah={handleNextSurah}
        onSelectSurah={handleSelectSurah}
        onUploadLocalQuran={handleUploadLocalQuran}
        onDeleteLocalQuran={handleDeleteLocalQuran}
        onClose={() => setQuranModalOpen(false)}
      />

      <AdhanOverlay
        isOpen={adhanOverlayState.isOpen}
        lang={resolvedLang}
        prayerKey={adhanOverlayState.prayerKey}
        prayerName={adhanOverlayState.prayerName}
        cityName={cityLabel.mosqueName ? `${cityLabel.mosqueName} · ${cityLabel.name}` : cityLabel.name}
        audioSource={adhanOverlayState.audioSource}
        showDua={settings.showAdhanDuaOverlay}
        stage={adhanOverlayState.stage}
        onAdvanceToDua={handleAdvanceToDua}
        onAdvanceToAdhkar={handleAdvanceToAdhkar}
        onStop={handleStopAdhan}
      />
    </div>
  );
}
