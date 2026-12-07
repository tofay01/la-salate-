import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
} from 'adhan';
import { TRANSLATIONS } from '../i18n/translations';
import {
  CalculationMethodId,
  CityOption,
  MadhabId,
  PrayerEntry,
  PrayerKey,
  PrayerScheduleSummary,
  ResolvedLanguage,
} from '../types';

export const PRAYER_NAMES_AR: Record<PrayerKey, string> = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

function getAdhanParams(methodId: CalculationMethodId, madhabId: MadhabId): CalculationParameters {
  let params: CalculationParameters;
  switch (methodId) {
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'MuslimWorldLeague':
      params = CalculationMethod.MuslimWorldLeague();
      break;
    case 'UOIF':
      params = new CalculationParameters('Other', 12, 12);
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Dubai':
      params = CalculationMethod.Dubai();
      break;
    case 'Qatar':
      params = CalculationMethod.Qatar();
      break;
    case 'Kuwait':
      params = CalculationMethod.Kuwait();
      break;
    case 'Turkey':
      params = CalculationMethod.Turkey();
      break;
    case 'Singapore':
      params = CalculationMethod.Singapore();
      break;
    default:
      params = CalculationMethod.UmmAlQura();
  }
  params.madhab = madhabId === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export function formatPrayerClock(
  date: Date,
  use24Hour: boolean,
  lang: ResolvedLanguage = 'ar'
): string {
  const hours24 = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  if (use24Hour) {
    return `${hours24.toString().padStart(2, '0')}:${minutes}`;
  }
  const period =
    lang === 'ar'
      ? hours24 >= 12
        ? 'م'
        : 'ص'
      : hours24 >= 12
      ? 'PM'
      : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12.toString().padStart(2, '0')}:${minutes} ${period}`;
}

export function formatLiveClock(
  date: Date,
  use24Hour: boolean,
  showSeconds: boolean,
  lang: ResolvedLanguage = 'ar'
): { main: string; seconds: string; period: string } {
  const hours24 = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  if (use24Hour) {
    return {
      main: `${hours24.toString().padStart(2, '0')}:${minutes}`,
      seconds: showSeconds ? seconds : '',
      period: '',
    };
  }
  const period =
    lang === 'ar'
      ? hours24 >= 12
        ? 'مساءً'
        : 'صباحاً'
      : hours24 >= 12
      ? 'PM'
      : 'AM';
  const hours12 = hours24 % 12 || 12;
  return {
    main: `${hours12.toString().padStart(2, '0')}:${minutes}`,
    seconds: showSeconds ? seconds : '',
    period,
  };
}

export function formatGregorianDate(date: Date, lang: ResolvedLanguage = 'ar'): string {
  const locale =
    lang === 'ar' ? 'ar-SA-u-nu-latn' : lang === 'fr' ? 'fr-FR' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString(lang);
  }
}

export function formatHijriDate(
  date: Date,
  offsetDays: number,
  lang: ResolvedLanguage = 'ar'
): string {
  const adjusted = new Date(date.getTime() + offsetDays * 86400000);
  const locale =
    lang === 'ar'
      ? 'ar-SA-u-ca-islamic-umalqura-nu-latn'
      : lang === 'fr'
      ? 'fr-FR-u-ca-islamic-umalqura'
      : 'en-US-u-ca-islamic-umalqura';
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(adjusted);
  } catch {
    try {
      return new Intl.DateTimeFormat('ar-u-ca-islamic-nu-latn', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(adjusted);
    } catch {
      return '';
    }
  }
}

export function formatCountdownHMS(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s
    .toString()
    .padStart(2, '0')}`;
}

export function formatDurationPhrase(ms: number, lang: ResolvedLanguage = 'ar'): string {
  const totalMin = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;

  if (lang === 'en') {
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    if (m > 0) return `${m} min`;
    return 'Less than a minute';
  }

  if (lang === 'fr') {
    if (h > 0 && m > 0) return `${h}h ${m} min`;
    if (h > 0) return `${h} h`;
    if (m > 0) return `${m} min`;
    return 'Moins d’une minute';
  }

  const formatHours = (val: number) => {
    if (val === 1) return 'ساعة';
    if (val === 2) return 'ساعتين';
    if (val >= 3 && val <= 10) return `${val} ساعات`;
    return `${val} ساعة`;
  };

  const formatMinutes = (val: number) => {
    if (val === 1) return 'دقيقة';
    if (val === 2) return 'دقيقتين';
    if (val >= 3 && val <= 10) return `${val} دقائق`;
    return `${val} دقيقة`;
  };

  if (h > 0 && m > 0) {
    return `${formatHours(h)} و ${formatMinutes(m)}`;
  }
  if (h > 0) {
    return formatHours(h);
  }
  if (m > 0) {
    return formatMinutes(m);
  }
  return 'أقل من دقيقة';
}

export function calculateDistanceToKaabaKm(lat: number, lon: number): number {
  const kaabaLat = 21.4225;
  const kaabaLon = 39.8262;
  const R = 6371;
  const dLat = ((kaabaLat - lat) * Math.PI) / 180;
  const dLon = ((kaabaLon - lon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat * Math.PI) / 180) *
      Math.cos((kaabaLat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function computePrayerSchedule(
  now: Date,
  city: CityOption,
  methodId: CalculationMethodId,
  madhabId: MadhabId,
  use24Hour: boolean,
  lang: ResolvedLanguage = 'ar'
): PrayerScheduleSummary {
  const coordinates = new Coordinates(city.latitude, city.longitude);
  const params = getAdhanParams(methodId, madhabId);
  const localizedPrayers = TRANSLATIONS[lang].prayers;

  const todayTimes = new PrayerTimes(coordinates, now, params);
  const tomorrow = new Date(now.getTime() + 86400000);
  const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
  const yesterday = new Date(now.getTime() - 86400000);
  const yesterdayTimes = new PrayerTimes(coordinates, yesterday, params);

  const rawOrder: { key: PrayerKey; time: Date }[] = [
    { key: 'fajr', time: todayTimes.fajr },
    { key: 'sunrise', time: todayTimes.sunrise },
    { key: 'dhuhr', time: todayTimes.dhuhr },
    { key: 'asr', time: todayTimes.asr },
    { key: 'maghrib', time: todayTimes.maghrib },
    { key: 'isha', time: todayTimes.isha },
  ];

  const nowMs = now.getTime();
  let nextIdx = rawOrder.findIndex((p) => p.time.getTime() > nowMs);

  let nextPrayerEntry: PrayerEntry;
  let previousPrayerTime: Date;

  if (nextIdx === -1) {
    // After Isha: next prayer is tomorrow's Fajr
    nextPrayerEntry = {
      key: 'fajr',
      nameAr: localizedPrayers.fajr,
      time: tomorrowTimes.fajr,
      formattedTime: formatPrayerClock(tomorrowTimes.fajr, use24Hour, lang),
      isSunrise: false,
      isNext: true,
      isPassed: false,
    };
    previousPrayerTime = todayTimes.isha;
  } else {
    const target = rawOrder[nextIdx];
    nextPrayerEntry = {
      key: target.key,
      nameAr: localizedPrayers[target.key],
      time: target.time,
      formattedTime: formatPrayerClock(target.time, use24Hour, lang),
      isSunrise: target.key === 'sunrise',
      isNext: true,
      isPassed: false,
    };
    previousPrayerTime = nextIdx === 0 ? yesterdayTimes.isha : rawOrder[nextIdx - 1].time;
  }

  // Build today's 6 entries (or if all passed after Isha, highlight Fajr as upcoming)
  const entries: PrayerEntry[] = rawOrder.map((item, idx) => {
    const isNext = nextIdx === -1 ? item.key === 'fajr' : idx === nextIdx;
    const isPassed = nextIdx === -1 ? false : idx < nextIdx;
    return {
      key: item.key,
      nameAr: localizedPrayers[item.key],
      time: item.time,
      formattedTime: formatPrayerClock(item.time, use24Hour, lang),
      isSunrise: item.key === 'sunrise',
      isNext,
      isPassed,
    };
  });

  // Independent sunrise calculation (today's if upcoming, otherwise tomorrow's)
  const isSunriseUpcomingToday = todayTimes.sunrise.getTime() > nowMs;
  const targetSunriseTime = isSunriseUpcomingToday ? todayTimes.sunrise : tomorrowTimes.sunrise;
  const sunriseRemainingMs = Math.max(0, targetSunriseTime.getTime() - nowMs);
  const sunriseEntry: PrayerEntry = {
    key: 'sunrise',
    nameAr: localizedPrayers.sunrise,
    time: targetSunriseTime,
    formattedTime: formatPrayerClock(targetSunriseTime, use24Hour, lang),
    isSunrise: true,
    isNext: nextPrayerEntry.key === 'sunrise',
    isPassed: !isSunriseUpcomingToday,
  };

  const remainingMs = Math.max(0, nextPrayerEntry.time.getTime() - nowMs);
  const span = Math.max(1, nextPrayerEntry.time.getTime() - previousPrayerTime.getTime());
  const elapsed = Math.max(0, nowMs - previousPrayerTime.getTime());
  const progressPercent = Math.min(100, Math.max(0, (elapsed / span) * 100));

  const qiblaBearing = Math.round(Qibla(coordinates) * 10) / 10;
  const distanceToKaabaKm = calculateDistanceToKaabaKm(city.latitude, city.longitude);

  return {
    entries,
    nextPrayer: nextPrayerEntry,
    sunriseEntry,
    previousPrayerTime,
    remainingMs,
    sunriseRemainingMs,
    isSunriseUpcoming: isSunriseUpcomingToday,
    progressPercent,
    qiblaBearing,
    distanceToKaabaKm,
  };
}
