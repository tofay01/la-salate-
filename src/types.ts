export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type CalculationMethodId =
  | 'UmmAlQura'
  | 'MuslimWorldLeague'
  | 'UOIF'
  | 'Egyptian'
  | 'Karachi'
  | 'NorthAmerica'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'Turkey'
  | 'Singapore';

export type MadhabId = 'shafi' | 'maliki' | 'hanafi';

export type NavTabId = 'home' | 'qibla' | 'notifications' | 'settings' | 'about';

export type AppLanguage = 'auto' | 'ar' | 'en' | 'fr';
export type ResolvedLanguage = 'ar' | 'en' | 'fr';

export interface CityOption {
  id: string;
  nameAr: string;
  nameEn?: string;
  nameFr?: string;
  countryAr: string;
  countryEn?: string;
  countryFr?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  defaultMethod: CalculationMethodId;
  isCustomGps?: boolean;
  mosqueName?: string;
  mosqueDistanceM?: number;
}

export interface NearbyMosque {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  distanceM: number;
  address?: string;
}

export interface PrayerEntry {
  key: PrayerKey;
  nameAr: string;
  time: Date;
  formattedTime: string;
  isSunrise: boolean;
  isNext: boolean;
  isPassed: boolean;
}

export interface PrayerScheduleSummary {
  entries: PrayerEntry[];
  nextPrayer: PrayerEntry;
  sunriseEntry: PrayerEntry;
  jumuahFormattedTime: string;
  isFriday: boolean;
  previousPrayerTime: Date;
  remainingMs: number;
  sunriseRemainingMs: number;
  isSunriseUpcoming: boolean;
  progressPercent: number;
  qiblaBearing: number;
  distanceToKaabaKm: number;
}

export interface PrayerAlertSettings {
  fajr: boolean;
  sunrise: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
}

export type TickerFontId =
  | 'Amiri'
  | 'Cairo'
  | 'Noto Naskh Arabic'
  | 'Tajawal'
  | 'Aref Ruqaa';

export type TickerFontSizeId = 'sm' | 'md' | 'lg' | 'xl';

export interface AppSettings {
  city: CityOption;
  citySelectionMode: 'auto' | 'manual';
  language: AppLanguage;
  calculationMethod: CalculationMethodId;
  madhab: MadhabId;
  use24Hour: boolean;
  showSeconds: boolean;
  hijriOffset: number;
  alerts: PrayerAlertSettings;
  preAdhanMinutes: number;
  enableSound: boolean;
  enableNotifications: boolean;
  showAdhanDuaOverlay: boolean;
  adhanVolume: number;
  keepScreenAwake: boolean;
  oledShift: boolean;
  autoScreensaverMinutes: number;
  quranAutoPlayOnScreensaver: boolean;
  quranReciterId: string;
  quranSurahNumber: number;
  quranVolume: number;
  tickerFontFamily: TickerFontId;
  tickerFontSize: TickerFontSizeId;
  tickerTextColor: string;
  tickerBgColor: string;
}

export type AudioSlot = 'regular' | 'fajr' | 'quran';

export interface StoredAudioMeta {
  slot: AudioSlot;
  name: string;
  type: string;
  size: number;
  updatedAt: number;
}
