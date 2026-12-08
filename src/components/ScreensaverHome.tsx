import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Navigation,
} from 'lucide-react';
import { DAILY_VERSES } from '../data/islamicContent';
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
  PrayerIconSvg,
  SunriseHorizonArtwork,
  VerseCartoucheOrnament,
} from './IslamicArtwork';

interface ScreensaverHomeProps {
  now: Date;
  lang: ResolvedLanguage;
  settings: AppSettings;
  schedule: PrayerScheduleSummary;
  onOpenCityModal: () => void;
  onPrayerCardSelect: (entry: PrayerEntry) => void;
}

export const ScreensaverHome: React.FC<ScreensaverHomeProps> = ({
  now,
  lang,
  settings,
  schedule,
  onOpenCityModal,
  onPrayerCardSelect,
}) => {
  const [verseOffset, setVerseOffset] = useState(0);
  const [mosqueImgError, setMosqueImgError] = useState(false);
  const [sunriseImgError, setSunriseImgError] = useState(false);

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const cityLabel = getCityDisplayName(settings.city, lang);

  // Rotate Quranic verses periodically (every 5 minutes) or manually
  const autoCycleIndex = Math.floor(now.getTime() / (5 * 60 * 1000));
  const verseIdx =
    ((autoCycleIndex + verseOffset) % DAILY_VERSES.length + DAILY_VERSES.length) %
    DAILY_VERSES.length;
  const activeVerse = DAILY_VERSES[verseIdx];

  const liveClock = formatLiveClock(now, settings.use24Hour, settings.showSeconds, lang);
  const gregorianDate = formatGregorianDate(now, lang);
  const hijriDate = formatHijriDate(now, settings.hijriOffset, lang);

  const remainingHMS = formatCountdownHMS(schedule.remainingMs);
  const remainingPhrase = formatDurationPhrase(schedule.remainingMs, lang);
  const sunriseRemainingPhrase = formatDurationPhrase(schedule.sunriseRemainingMs, lang);

  const handleCycleVerse = (delta: number) => {
    setVerseOffset((v) => v + delta);
  };

  return (
    <div className="w-full space-y-3.5 tv:space-y-0 tv:h-full tv:grid tv:grid-rows-[minmax(0,0.85fr)_auto_minmax(0,1.15fr)] tv:gap-2.5 lg:gap-3.5 xl:gap-4">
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

        {/* Arch Digital Clock & Enlarged Remaining Time (5 cols on TV/Desktop) */}
        <div className="tv:col-span-5 rounded-3xl border-2 border-[#F3D478] bg-gradient-to-b from-[#093229]/92 via-[#07261F]/95 to-[#051C17] p-3.5 tv:p-2.5 lg:p-4 flex flex-col items-center justify-between text-center relative overflow-hidden shadow-[0_0_22px_rgba(243,212,120,0.22)] min-h-0">
          {/* Pointed Islamic Arch SVG around Clock (stretches to full width so digits never touch sides) */}
          <div className="relative w-full max-w-[330px] lg:max-w-[375px] mx-auto pt-4 pb-1.5 px-7 flex flex-col items-center justify-center flex-1 min-h-0">
            <svg
              viewBox="0 0 300 175"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M10 172 V82 C10 46, 80 24, 150 5 C220 24, 290 46, 290 82 V172"
                fill="rgba(5, 28, 23, 0.58)"
                stroke="url(#clock-arch-gold)"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
              <defs>
                <linearGradient id="clock-arch-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFF2B8" />
                  <stop offset="65%" stopColor="#F3D478" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.45" />
                </linearGradient>
              </defs>
            </svg>

            <div className="relative z-10 pt-2 tv:pt-1">
              <div className="flex items-baseline justify-center gap-1.5" dir="ltr">
                <span className="text-5xl sm:text-6xl tv:text-[2.6rem] lg:text-[3.25rem] xl:text-[4rem] font-extrabold tracking-tight text-[#F6F2E7] tabular-nums leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
                  {liveClock.main}
                </span>
                {liveClock.seconds && (
                  <span className="text-lg sm:text-xl tv:text-base lg:text-lg xl:text-xl font-bold text-[#F3D478] tabular-nums">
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

      {/* PRAYER TIMES ROW: 6 Ornamental 8-Pointed Star Prayer Medallions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 tv:grid-cols-6 gap-2.5 tv:gap-2 lg:gap-3 items-center justify-items-center">
        {schedule.entries.map((entry) => {
          const isHighlighted = entry.isNext;
          return (
            <button
              key={entry.key}
              type="button"
              data-tv-focusable="true"
              onClick={() => onPrayerCardSelect(entry)}
              className={`group relative aspect-square w-full max-w-[144px] sm:max-w-[160px] tv:max-w-[126px] lg:max-w-[148px] xl:max-w-[180px] rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                isHighlighted
                  ? 'scale-[1.06] drop-shadow-[0_0_18px_rgba(248,228,160,0.85)]'
                  : entry.isSunrise
                  ? 'drop-shadow-[0_4px_12px_rgba(0,0,0,0.55)] opacity-95 hover:scale-[1.03]'
                  : 'drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] hover:scale-[1.03]'
              }`}
            >
              {/* Clipped 8-Pointed Star Ornament Frame (Zero White Corners) */}
              <div className="rub-el-hizb-clip absolute inset-0 overflow-hidden">
                <img
                  src="/assets/aistudio/979440847556f73dc8778bb16f19e0df_e0057c9b.jpg"
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
                {/* Soft Inner Plaque Tint for Even Legibility & Next-Prayer Gold Shimmer */}
                <div
                  className={`absolute inset-[20%] rounded-full pointer-events-none ${
                    isHighlighted
                      ? 'bg-[radial-gradient(circle,rgba(255,244,196,0.88)_0%,rgba(243,212,120,0.58)_72%,transparent_100%)]'
                      : 'bg-[radial-gradient(circle,rgba(255,250,238,0.72)_0%,rgba(245,235,214,0.44)_72%,transparent_100%)]'
                  }`}
                />
              </div>

              {/* Prayer Icon, Name & Time Centered Cleanly Inside the Star Medallion */}
              <div className="relative z-10 w-full h-full px-[21%] py-[19%] flex flex-col items-center justify-center text-center gap-0.5">
                <PrayerIconSvg
                  prayerKey={entry.key}
                  className={`w-4 h-4 sm:w-5 sm:h-5 tv:w-4 tv:h-4 lg:w-5 lg:h-5 xl:w-6 xl:h-6 shrink-0 ${
                    isHighlighted
                      ? 'text-[#7A540E]'
                      : entry.isSunrise
                      ? 'text-[#9A6F18]'
                      : 'text-[#14473B]'
                  }`}
                />

                <div className="text-[13px] sm:text-sm tv:text-[12px] lg:text-sm xl:text-base font-extrabold text-[#06241D] leading-tight">
                  {entry.nameAr}
                </div>

                <div
                  className="text-base sm:text-lg tv:text-[15px] lg:text-lg xl:text-2xl font-black tabular-nums tracking-tight text-[#041612] leading-none"
                  dir="ltr"
                >
                  {entry.formattedTime}
                </div>

                {isHighlighted && (
                  <div className="mt-0.5 px-1.5 py-0.5 rounded-md bg-[#06241D] text-[#F8E4A0] text-[8px] sm:text-[9px] tv:text-[8px] lg:text-[9px] xl:text-[10px] font-bold leading-none whitespace-nowrap shadow-sm">
                    {t.home.upcomingLabel}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* BOTTOM SHOWCASE ROW: Compact Sunrise Card (3 cols) + Wide Ornamental "آية اليوم" Cartouche (9 cols) */}
      <div className="grid grid-cols-1 tv:grid-cols-12 gap-3 tv:gap-3 lg:gap-4 items-stretch min-h-0">
        {/* Independent Sunrise Card (3 cols) */}
        <div className="tv:col-span-3 relative rounded-3xl border-2 border-[#F3D478] bg-[#07261F] overflow-hidden min-h-[126px] tv:min-h-0 flex items-center shadow-[0_0_20px_rgba(243,212,120,0.22)]">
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

          <div className="relative z-10 w-full p-3.5 lg:p-4 flex items-center justify-between gap-2">
            <div className={`${isRtl ? 'text-left mr-auto' : 'text-right ml-auto'} space-y-0.5 lg:space-y-1`}>
              <div className="text-xs lg:text-sm font-bold text-[#F3D478]">
                {t.home.sunriseTitle}
              </div>
              <div
                className="text-3xl tv:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-[#F6F2E7] tabular-nums tracking-tight"
                dir="ltr"
              >
                {schedule.sunriseEntry.formattedTime}
              </div>
              <div className="text-[11px] lg:text-xs text-[#D7E3DF] flex items-center justify-end gap-1">
                <Clock className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
                <span>
                  {schedule.isSunriseUpcoming
                    ? t.home.afterDuration(sunriseRemainingPhrase)
                    : t.home.nextSunriseAfter(sunriseRemainingPhrase)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated "آية اليوم" Ornamental Cartouche (9 cols — Expanded Top/Bottom & Safe Inner Padding) */}
        <div className="tv:col-span-9 relative min-h-[255px] sm:min-h-[285px] tv:min-h-0">
          {/* Top-Corner Controls Tucked Cleanly Outside the Central Mandala Crown */}
          <div className="absolute top-0 inset-x-1 z-20 flex items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] px-3 py-1 text-xs lg:text-sm font-bold text-[#051E19] shadow-[0_0_12px_rgba(243,212,120,0.4)] whitespace-nowrap">
              <BookOpen className="w-3.5 h-3.5 lg:w-4 lg:h-4 shrink-0" />
              <span>{t.home.tabVerse}</span>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => handleCycleVerse(-1)}
                className="min-h-[30px] min-w-[30px] lg:min-h-[34px] lg:min-w-[34px] rounded-lg border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(243,212,120,0.25)]"
                aria-label={t.home.prev}
              >
                {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => handleCycleVerse(1)}
                className="min-h-[30px] min-w-[30px] lg:min-h-[34px] lg:min-w-[34px] rounded-lg border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(243,212,120,0.25)]"
                aria-label={t.home.next}
              >
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Transparent & Vertically Expanded Emerald & Gold Islamic Ornament */}
          <div className="absolute -top-[4%] -bottom-[4%] -left-[2%] -right-[2%] drop-shadow-[0_0_24px_rgba(243,212,120,0.38)] pointer-events-none">
            <VerseCartoucheOrnament className="w-full h-full object-fill select-none pointer-events-none" />
          </div>

          {/* Quran Verse Body Centered With Generous Top/Bottom/Side Clearance */}
          <div className="absolute inset-x-[14.5%] top-[24%] bottom-[24%] z-10 overflow-hidden flex flex-col items-center justify-center px-3 py-1 text-center">
            <p
              className="font-amiri font-bold text-lg sm:text-xl tv:text-[1.28rem] lg:text-[1.58rem] xl:text-[1.95rem] text-[#FFF4CC] leading-[1.55] line-clamp-2 xl:line-clamp-3 drop-shadow-[0_1px_5px_rgba(0,0,0,0.75)]"
              dir="rtl"
            >
              ﴿ {activeVerse.text} ﴾
            </p>
            <div className="mt-1 text-xs sm:text-sm tv:text-xs lg:text-sm xl:text-base font-bold text-[#F3D478] shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
              ({activeVerse.reference})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
