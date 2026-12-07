export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type CalculationMethodId =
  | 'UmmAlQura'
  | 'MuslimWorldLeague'
  | 'Egyptian'
  | 'Karachi'
  | 'NorthAmerica'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'Turkey'
  | 'Singapore';

export type MadhabId = 'shafi' | 'hanafi';

export type NavTabId = 'home' | 'qibla' | 'notifications' | 'settings' | 'about';

export interface CityOption {
  id: string;
  nameAr: string;
  countryAr: string;
  latitude: number;
  longitude: number;
  defaultMethod: CalculationMethodId;
  isCustomGps?: boolean;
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

export interface AppSettings {
  city: CityOption;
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
}

export type AudioSlot = 'regular' | 'fajr';

export interface StoredAudioMeta {
  slot: AudioSlot;
  name: string;
  type: string;
  size: number;
  updatedAt: number;
}
