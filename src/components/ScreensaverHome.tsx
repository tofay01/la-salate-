import React, { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Navigation,
} from 'lucide-react';
import {
  ADHAN_DUA,
  DAILY_HADITHS,
  DAILY_VERSES,
} from '../data/islamicContent';
import { getCityDisplayName, TRANSLATIONS } from '../i18n/translations';
import { AppSettings, PrayerEntry, PrayerScheduleSummary, ResolvedLanguage } from '../types';
import {
  formatCountdownHMS,
  formatDurationPhrase,
  formatGregorianDate,
  formatHijriDate,
  formatLiveClock,
} from '../utils/prayerService';
import {
  MosqueSunsetArtwork,
  OrnamentalCorner,
  PrayerIconSvg,
  SunriseHorizonArtwork,
} from './IslamicArtwork';

interface ScreensaverHomeProps {
  now: Date;
  lang: ResolvedLanguage;
  settings: AppSettings;
  schedule: PrayerScheduleSummary;
  onOpenCityModal: () => void;
  onPrayerCardSelect: (entry: PrayerEntry) => void;
}

type ReflectionTab = 'verse' | 'hadith' | 'dua';

export const ScreensaverHome: React.FC<ScreensaverHomeProps> = ({
  now,
  lang,
  settings,
  schedule,
  onOpenCityModal,
  onPrayerCardSelect,
}) => {
  const [manualSelection, setManualSelection] = useState<{
    tab: ReflectionTab;
    slot: number;
  } | null>(null);
  const [verseOffset, setVerseOffset] = useState(0);
  const [hadithOffset, setHadithOffset] = useState(0);
  const [mosqueImgError, setMosqueImgError] = useState(false);
  const [sunriseImgError, setSunriseImgError] = useState(false);

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const cityLabel = getCityDisplayName(settings.city, lang);

  // Alternate between Quranic Verse and Prophetic Hadith every 5 minutes
  const fiveMinSlot = Math.floor(now.getTime() / (5 * 60 * 1000));
  const autoTab: ReflectionTab = fiveMinSlot % 2 === 0 ? 'verse' : 'hadith';
  const reflectionTab: ReflectionTab =
    manualSelection && manualSelection.slot === fiveMinSlot
      ? manualSelection.tab
      : autoTab;

  const autoCycleIndex = Math.floor(fiveMinSlot / 2);
  const verseIdx =
    ((autoCycleIndex + verseOffset) % DAILY_VERSES.length + DAILY_VERSES.length) %
    DAILY_VERSES.length;
  const hadithIdx =
    ((autoCycleIndex + hadithOffset) % DAILY_HADITHS.length + DAILY_HADITHS.length) %
    DAILY_HADITHS.length;

  const activeVerse = DAILY_VERSES[verseIdx];
  const activeHadith = DAILY_HADITHS[hadithIdx];

  const liveClock = formatLiveClock(now, settings.use24Hour, settings.showSeconds, lang);
  const gregorianDate = formatGregorianDate(now, lang);
  const hijriDate = formatHijriDate(now, settings.hijriOffset, lang);

  const remainingHMS = formatCountdownHMS(schedule.remainingMs);
  const remainingPhrase = formatDurationPhrase(schedule.remainingMs, lang);
  const sunriseRemainingPhrase = formatDurationPhrase(schedule.sunriseRemainingMs, lang);

  const handleSelectReflectionTab = (tab: ReflectionTab) => {
    setManualSelection({ tab, slot: fiveMinSlot });
  };

  const handleCycleReflection = (delta: number) => {
    if (reflectionTab === 'verse') {
      setVerseOffset((v) => v + delta);
    } else if (reflectionTab === 'hadith') {
      setHadithOffset((v) => v + delta);
    }
  };

  return (
    <div className="w-full space-y-3.5 tv:space-y-0 tv:h-full tv:grid tv:grid-rows-[minmax(0,1.18fr)_auto_minmax(0,0.82fr)] tv:gap-2.5 lg:gap-3.5 xl:gap-4">
      {/* HERO SECTION: Arch Mosque Scene + City/Dates + Large Arch Live Clock & Large Remaining Time */}
      <div className="grid grid-cols-1 tv:grid-cols-12 gap-3 tv:gap-3 lg:gap-4 items-stretch min-h-0">
        {/* Mosque Pointed Arch Hero + City & Dates (7 cols on TV/Desktop to give Clock 5 cols) */}
        <div className="tv:col-span-7 relative rounded-3xl border-2 border-[#F3D478] bg-[#06231D]/90 overflow-hidden min-h-[210px] tv:min-h-0 flex flex-col justify-between shadow-[0_0_22px_rgba(243,212,120,0.22)]">
          <MosqueSunsetArtwork className="absolute inset-0 w-full h-full object-cover" />
          {!mosqueImgError && (
            <img
              src="/assets/aistudio/______________-780x470_1d4b9653.jpg"
              alt={t.appTitle}
              referrerPolicy="no-referrer"
              onError={() => setMosqueImgError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}

          {/* Golden Mihrab Arch Silhouette Accent Overlay */}
          <svg
            viewBox="0 0 800 320"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M12 320 V168 C12 92, 190 48, 400 8 C610 48, 788 92, 788 168 V320"
              fill="none"
              stroke="url(#hero-arch-gold)"
              strokeWidth="3.5"
            />
            <defs>
              <linearGradient id="hero-arch-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF0B3" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#F3D478" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FFF0B3" stopOpacity="0.95" />
              </linearGradient>
            </defs>
          </svg>

          {/* Contrast Scrim for Dates & City */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              isRtl
                ? 'bg-gradient-to-l from-[#041814]/88 via-[#06241E]/40 to-transparent'
                : 'bg-gradient-to-r from-[#041814]/88 via-[#06241E]/40 to-transparent'
            }`}
          />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#041814]/85 to-transparent pointer-events-none" />

          {/* Foreground Info */}
          <div className="relative z-10 p-4 tv:p-4 lg:p-6 flex flex-col justify-between h-full gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={onOpenCityModal}
                className="min-h-[40px] tv:min-h-[42px] px-3.5 py-1.5 rounded-2xl border-2 border-[#F3D478] bg-[#051F19]/88 backdrop-blur-md text-[#F8E4A0] text-sm tv:text-base font-bold flex items-center gap-2 hover:border-[#FFF1B8] hover:bg-[#082C25] transition-all cursor-pointer shadow-[0_0_16px_rgba(243,212,120,0.25)]"
              >
                {settings.city.isCustomGps ? (
                  <Navigation className="w-4 h-4 text-[#F3D478] shrink-0" />
                ) : (
                  <MapPin className="w-4 h-4 text-[#F3D478] shrink-0" />
                )}
                <span>{cityLabel.name}</span>
                <ChevronDown className="w-4 h-4 text-[#F3D478]" />
              </button>

              <div className="tv:hidden text-xs text-[#F8E4A0] bg-[#051F19]/85 border-2 border-[#F3D478]/85 rounded-xl px-3 py-1.5 backdrop-blur-md">
                {schedule.nextPrayer.nameAr} ·{' '}
                <span className="font-bold tabular-nums">{t.home.afterDuration(remainingPhrase)}</span>
              </div>
            </div>

            {/* Dates & Ornament */}
            <div className="space-y-1 max-w-md">
              <div className="flex items-center gap-2 text-sm tv:text-base lg:text-lg font-bold text-[#F6F2E7] drop-shadow">
                <Calendar className="w-4 h-4 lg:w-5 lg:h-5 text-[#F3D478] shrink-0" />
                <span>{gregorianDate}</span>
              </div>
              <div
                className={`text-xs tv:text-sm lg:text-base font-medium text-[#F3D478] drop-shadow ${
                  isRtl ? 'pr-6' : 'pl-6'
                }`}
              >
                {hijriDate}
              </div>

              <div className="pt-1 flex items-center gap-2 opacity-80" aria-hidden="true">
                <div className="h-px flex-1 bg-gradient-to-l from-[#D4AF37]/75 to-transparent" />
                <div className="w-2 h-2 rotate-45 border border-[#F3D478] bg-[#D4AF37]/40" />
                <div className="h-px flex-1 bg-gradient-to-r from-[#D4AF37]/75 to-transparent" />
              </div>
            </div>
          </div>
        </div>

        {/* Enlarged Arch Digital Clock & Enlarged Remaining Time (5 cols on TV/Desktop) */}
        <div className="tv:col-span-5 rounded-3xl border-2 border-[#F3D478] bg-gradient-to-b from-[#093229]/92 via-[#07261F]/95 to-[#051C17] p-3.5 tv:p-3 lg:p-5 flex flex-col items-center justify-between text-center relative overflow-hidden shadow-[0_0_22px_rgba(243,212,120,0.22)] min-h-0">
          {/* Pointed Islamic Arch SVG around Giant Clock */}
          <div className="relative w-full max-w-[310px] lg:max-w-[360px] mx-auto pt-2 pb-1 px-3 flex flex-col items-center justify-center flex-1 min-h-0">
            <svg
              viewBox="0 0 300 175"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M10 172 V82 C10 46, 80 24, 150 5 C220 24, 290 46, 290 82 V172"
                fill="rgba(5, 28, 23, 0.58)"
                stroke="url(#clock-arch-gold)"
                strokeWidth="3.2"
              />
              <defs>
                <linearGradient id="clock-arch-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFF2B8" />
                  <stop offset="65%" stopColor="#F3D478" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.45" />
                </linearGradient>
              </defs>
            </svg>

            <div className="relative z-10 pt-3 tv:pt-2">
              <div className="flex items-baseline justify-center gap-1.5" dir="ltr">
                <span className="text-6xl sm:text-7xl tv:text-[3.6rem] lg:text-[4.65rem] xl:text-[5.5rem] font-extrabold tracking-tight text-[#F6F2E7] tabular-nums leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
                  {liveClock.main}
                </span>
                {liveClock.seconds && (
                  <span className="text-xl sm:text-2xl tv:text-xl lg:text-2xl xl:text-3xl font-bold text-[#F3D478] tabular-nums">
                    :{liveClock.seconds}
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center justify-center gap-2 text-xs lg:text-sm text-[#B7C9C3]">
                <span>{t.home.currentTime}</span>
                {liveClock.period && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F3D478] font-bold">{liveClock.period}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Enlarged Remaining Time Section ("الزمن المتبقي" + Giant Countdown Digits) */}
          <div className="w-full pt-2 tv:pt-2 border-t border-[#D4AF37]/25 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm sm:text-base tv:text-sm lg:text-base xl:text-lg font-bold text-[#F6F2E7] flex items-center gap-1.5">
                <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-[#F3D478] shrink-0" />
                <span>{t.home.timeRemainingFor(schedule.nextPrayer.nameAr, schedule.nextPrayer.isSunrise)}</span>
              </span>
              <span
                className="text-2xl sm:text-3xl tv:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-[#F8E4A0] tabular-nums tracking-tight leading-none"
                dir="ltr"
              >
                {remainingHMS}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#041713] overflow-hidden border border-[#D4AF37]/20">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#F8E4A0] to-[#C89B3C] transition-all duration-500"
                style={{ width: `${schedule.progressPercent}%` }}
              />
            </div>

            <div className="text-xs lg:text-sm text-[#F3D478] font-semibold">
              {t.home.afterDuration(remainingPhrase)}
            </div>
          </div>
        </div>
      </div>

      {/* PRAYER TIMES ROW: 6 Islamic Pointed Arch Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 tv:grid-cols-6 gap-2.5 tv:gap-2.5 lg:gap-3.5">
        {schedule.entries.map((entry) => {
          const isHighlighted = entry.isNext;
          return (
            <button
              key={entry.key}
              type="button"
              data-tv-focusable="true"
              onClick={() => onPrayerCardSelect(entry)}
              className={`min-h-[108px] tv:min-h-[102px] lg:min-h-[124px] xl:min-h-[140px] rounded-t-[48%] rounded-b-2xl pt-5 pb-2.5 px-2.5 lg:pt-6 lg:pb-3 lg:px-3.5 flex flex-col items-center justify-center gap-0.5 lg:gap-1 transition-all cursor-pointer relative overflow-hidden ${
                isHighlighted
                  ? 'bg-gradient-to-b from-[#7B6123]/90 via-[#493C1A]/95 to-[#0B2D25] shadow-[0_0_32px_rgba(248,228,160,0.45)]'
                  : entry.isSunrise
                  ? 'bg-gradient-to-b from-[#134639]/90 via-[#0A3128]/95 to-[#06221C] shadow-[0_0_18px_rgba(243,212,120,0.22)] hover:brightness-110'
                  : 'bg-gradient-to-b from-[#0A342B]/88 via-[#072820]/95 to-[#051D18] shadow-[0_0_18px_rgba(243,212,120,0.2)] hover:brightness-110'
              }`}
            >
              <svg
                viewBox="0 0 180 160"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M5 156 V66 C5 38, 46 21, 90 4 C134 21, 175 38, 175 66 V156 Q175 158 171 158 H9 Q5 158 5 156 Z"
                  fill="none"
                  stroke={
                    isHighlighted
                      ? '#FFF3C4'
                      : '#F3D478'
                  }
                  strokeWidth={isHighlighted ? '4.4' : '3.4'}
                />
                <path
                  d="M12 152 V68 C12 43, 49 27, 90 12 C131 27, 168 43, 168 68 V152"
                  fill="none"
                  stroke={
                    isHighlighted
                      ? 'rgba(255, 245, 204, 0.72)'
                      : 'rgba(243, 212, 120, 0.42)'
                  }
                  strokeWidth="1.4"
                />
              </svg>

              <PrayerIconSvg
                prayerKey={entry.key}
                className={`relative z-10 w-6 h-6 lg:w-7 lg:h-7 ${
                  isHighlighted
                    ? 'text-[#FFF1BA]'
                    : entry.isSunrise
                    ? 'text-[#F3D478]'
                    : 'text-[#D4AF37]'
                }`}
              />

              <div
                className={`relative z-10 text-sm lg:text-base xl:text-lg font-bold ${
                  isHighlighted ? 'text-[#FFF4CC]' : 'text-[#F6F2E7]'
                }`}
              >
                {entry.nameAr}
              </div>

              <div
                className={`relative z-10 text-lg lg:text-xl xl:text-2xl font-extrabold tabular-nums tracking-tight ${
                  isHighlighted ? 'text-white' : 'text-[#E8ECEA]'
                }`}
                dir="ltr"
              >
                {entry.formattedTime}
              </div>

              {isHighlighted && (
                <div className="relative z-10 text-[10px] lg:text-[11px] font-bold text-[#F8E4A0]">
                  {t.home.upcomingLabel}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* BOTTOM SHOWCASE ROW: Independent Sunrise Card + Verse / Hadith / Adhan Dua (5-Min Auto Alternation) */}
      <div className="grid grid-cols-1 tv:grid-cols-12 gap-3 tv:gap-3 lg:gap-4 items-stretch min-h-0">
        {/* Independent Sunrise Card (5 cols) */}
        <div className="tv:col-span-5 relative rounded-3xl border-2 border-[#F3D478] bg-[#07261F] overflow-hidden min-h-[126px] tv:min-h-0 flex items-center shadow-[0_0_20px_rgba(243,212,120,0.22)]">
          <SunriseHorizonArtwork className="absolute inset-0 w-full h-full object-cover" />
          {!sunriseImgError && (
            <img
              src="/assets/aistudio/___-______-____-_____-_____-______-____1d311b5b.jpg"
              alt={t.home.sunriseTitle}
              referrerPolicy="no-referrer"
              onError={() => setSunriseImgError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
          <div
            className={`absolute inset-0 pointer-events-none ${
              isRtl
                ? 'bg-gradient-to-r from-[#051E19]/92 via-[#06241E]/60 to-transparent'
                : 'bg-gradient-to-l from-[#051E19]/92 via-[#06241E]/60 to-transparent'
            }`}
          />

          <div className="relative z-10 w-full p-4 lg:p-5 flex items-center justify-between gap-3">
            <div className="hidden sm:block w-10" aria-hidden="true" />
            <div className={`${isRtl ? 'text-left mr-auto' : 'text-right ml-auto'} space-y-0.5 lg:space-y-1`}>
              <div className="text-xs lg:text-sm font-bold text-[#F3D478]">
                {t.home.sunriseTitle}
              </div>
              <div
                className="text-3xl lg:text-4xl xl:text-5xl font-extrabold text-[#F6F2E7] tabular-nums tracking-tight"
                dir="ltr"
              >
                {schedule.sunriseEntry.formattedTime}
              </div>
              <div className="text-[11px] lg:text-xs text-[#D7E3DF] flex items-center justify-end gap-1">
                <Clock className="w-3.5 h-3.5 text-[#F3D478]" />
                <span>
                  {schedule.isSunriseUpcoming
                    ? t.home.afterDuration(sunriseRemainingPhrase)
                    : t.home.nextSunriseAfter(sunriseRemainingPhrase)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Ornamental Verse / Hadith / Adhan Dua Card (7 cols) */}
        <div className="tv:col-span-7 relative rounded-3xl border-2 border-[#F3D478] bg-gradient-to-b from-[#082E26]/95 to-[#051D18]/95 p-3.5 lg:p-5 flex flex-col justify-between shadow-[0_0_20px_rgba(243,212,120,0.22)] overflow-hidden min-h-0">
          <OrnamentalCorner className="w-6 h-6 lg:w-7 lg:h-7 absolute top-2 right-2 rotate-90 pointer-events-none" />
          <OrnamentalCorner className="w-6 h-6 lg:w-7 lg:h-7 absolute top-2 left-2 pointer-events-none" />
          <OrnamentalCorner className="w-6 h-6 lg:w-7 lg:h-7 absolute bottom-2 right-2 rotate-180 pointer-events-none" />
          <OrnamentalCorner className="w-6 h-6 lg:w-7 lg:h-7 absolute bottom-2 left-2 -rotate-90 pointer-events-none" />

          {/* Header Tabs */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-1 shrink-0">
            <div className="flex items-center gap-1.5 bg-[#041814]/70 p-1 rounded-xl border-2 border-[#F3D478]/85">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => handleSelectReflectionTab('verse')}
                className={`min-h-[34px] px-2.5 lg:px-3 py-1 rounded-lg border-2 text-xs lg:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  reflectionTab === 'verse'
                    ? 'border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] shadow-[0_0_10px_rgba(243,212,120,0.35)]'
                    : 'border-[#F3D478]/55 text-[#F6F2E7] hover:border-[#F3D478] hover:text-[#F8E4A0]'
                }`}
              >
                {t.home.tabVerse}
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => handleSelectReflectionTab('hadith')}
                className={`min-h-[34px] px-2.5 lg:px-3 py-1 rounded-lg border-2 text-xs lg:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  reflectionTab === 'hadith'
                    ? 'border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] shadow-[0_0_10px_rgba(243,212,120,0.35)]'
                    : 'border-[#F3D478]/55 text-[#F6F2E7] hover:border-[#F3D478] hover:text-[#F8E4A0]'
                }`}
              >
                {t.home.tabHadith}
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => handleSelectReflectionTab('dua')}
                className={`min-h-[34px] px-2.5 lg:px-3 py-1 rounded-lg border-2 text-xs lg:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  reflectionTab === 'dua'
                    ? 'border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] shadow-[0_0_10px_rgba(243,212,120,0.35)]'
                    : 'border-[#F3D478]/55 text-[#F6F2E7] hover:border-[#F3D478] hover:text-[#F8E4A0]'
                }`}
              >
                {t.home.tabDua}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-[11px] text-[#A8C0B8]">
                {t.home.autoCycleHint}
              </span>
              {reflectionTab !== 'dua' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => handleCycleReflection(-1)}
                    className="min-h-[34px] min-w-[34px] rounded-lg border-2 border-[#F3D478] bg-[#051E19]/85 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(243,212,120,0.2)]"
                    aria-label={t.home.prev}
                  >
                    {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => handleCycleReflection(1)}
                    className="min-h-[34px] min-w-[34px] rounded-lg border-2 border-[#F3D478] bg-[#051E19]/85 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(243,212,120,0.2)]"
                    aria-label={t.home.next}
                  >
                    {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Content Body */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-3 py-1 min-h-0">
            {reflectionTab === 'verse' && (
              <>
                <p className="font-amiri text-xl tv:text-xl lg:text-2xl xl:text-3xl text-[#F8E4A0] leading-snug" dir="rtl">
                  ﴿ {activeVerse.text} ﴾
                </p>
                <div className="mt-1 text-xs text-[#B7C9C3]">
                  ({activeVerse.reference})
                </div>
              </>
            )}

            {reflectionTab === 'hadith' && (
              <>
                <p className="font-amiri text-base tv:text-base lg:text-lg xl:text-xl text-[#F6F2E7] leading-snug max-w-2xl line-clamp-3" dir="rtl">
                  «{activeHadith.text}»
                </p>
                <div className="mt-1 text-xs text-[#D4AF37]">
                  {activeHadith.narratorAndSource}
                </div>
              </>
            )}

            {reflectionTab === 'dua' && (
              <>
                <p className="font-amiri text-base tv:text-base lg:text-lg xl:text-xl text-[#F8E4A0] leading-snug max-w-2xl line-clamp-2" dir="rtl">
                  {ADHAN_DUA.mainDua}
                </p>
                {t.duaTranslated && (
                  <p className="mt-1 text-xs text-[#D7E3DF] max-w-2xl line-clamp-2">
                    {t.duaTranslated}
                  </p>
                )}
                <div className="mt-1 text-[11px] text-[#B7C9C3]">
                  {ADHAN_DUA.source}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
