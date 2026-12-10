import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Navigation,
} from 'lucide-react';
import { DAILY_VERSES, getDayOfYear } from '../data/islamicContent';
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
} from './IslamicArtwork';

interface ScreensaverHomeProps {
  now: Date;
  lang: ResolvedLanguage;
  settings: AppSettings;
  schedule: PrayerScheduleSummary;
  isActive?: boolean;
  onOpenCityModal: () => void;
  onPrayerCardSelect: (entry: PrayerEntry) => void;
}

export const ScreensaverHome: React.FC<ScreensaverHomeProps> = ({
  now,
  lang,
  settings,
  schedule,
  isActive = true,
  onOpenCityModal,
  onPrayerCardSelect,
}) => {
  const [mosqueImgError, setMosqueImgError] = useState(false);
  const [sunriseImgError, setSunriseImgError] = useState(false);
  const [clockVideoError, setClockVideoError] = useState(false);
  const [clockVideoReady, setClockVideoReady] = useState(false);
  const [verseOffset, setVerseOffset] = useState(0);
  const clockVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const vid = clockVideoRef.current;
    if (!vid || clockVideoError) return;

    vid.muted = true;
    vid.defaultMuted = true;

    const tryPlay = () => {
      if (vid.paused) {
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
    };

    tryPlay();
    vid.addEventListener('canplay', tryPlay);
    return () => {
      vid.removeEventListener('canplay', tryPlay);
    };
  }, [clockVideoError, isActive]);

  const t = TRANSLATIONS[lang];
  const cityLabel = getCityDisplayName(settings.city, lang);
  const isRtl = lang === 'ar';

  const baseVerseIdx = getDayOfYear(now) % DAILY_VERSES.length;
  const verseIdx =
    ((baseVerseIdx + verseOffset) % DAILY_VERSES.length + DAILY_VERSES.length) %
    DAILY_VERSES.length;
  const dailyVerse = DAILY_VERSES[verseIdx];
  const isLongVerse = dailyVerse.text.length > 74;

  const liveClock = formatLiveClock(now, settings.use24Hour, settings.showSeconds, lang);
  const gregorianDate = formatGregorianDate(now, lang);
  const hijriDate = formatHijriDate(now, settings.hijriOffset, lang);

  const remainingHMS = formatCountdownHMS(schedule.remainingMs);
  const remainingPhrase = formatDurationPhrase(schedule.remainingMs, lang);
  const sunriseRemainingPhrase = formatDurationPhrase(schedule.sunriseRemainingMs, lang);

  const fivePrayers = schedule.entries.filter((entry) => !entry.isSunrise);

  return (
    <div className="w-full space-y-4 tv:space-y-0 tv:h-full tv:grid tv:grid-rows-[minmax(0,0.98fr)_minmax(0,1.02fr)] tv:gap-[clamp(0.45rem,1.4dvh,1.15rem)]">
      {/* UPPER HERO: Sunrise Flank + Giant Central Clock Card + Daily Verse ("آية اليوم") & Residence/Mosque Flank */}
      <div className="grid grid-cols-1 tv:grid-cols-12 gap-3 tv:gap-[clamp(0.6rem,1.5vw,1.25rem)] items-stretch min-h-0">
        {/* Flank 1: Independent Sunrise ("الشروق") Card */}
        <button
          type="button"
          data-tv-focusable="true"
          onClick={() => onPrayerCardSelect(schedule.sunriseEntry)}
          className="order-2 tv:order-1 tv:col-span-3 relative rounded-3xl border-2 border-[#F3D478] bg-[#07261F]/90 overflow-hidden min-h-[155px] tv:min-h-0 flex flex-col items-center justify-center p-4 tv:p-[clamp(0.5rem,1.5dvh,1.25rem)] text-center shadow-[0_0_22px_rgba(243,212,120,0.22)] hover:border-[#FFF1B8] transition-all cursor-pointer"
        >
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
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,28,23,0.22)_0%,rgba(4,20,16,0.44)_100%)] pointer-events-none" />

          <div className="relative z-10 w-full flex flex-col items-center justify-center">
            <div className="text-xl sm:text-2xl tv:text-[clamp(1rem,2.6dvh,1.75rem)] font-bold text-[#F3D478] [text-shadow:0_2px_10px_rgba(0,0,0,0.92),0_0_4px_rgba(0,0,0,0.85)]">
              {t.home.sunriseTitle}
            </div>

            <div
              className="mt-1.5 tv:mt-[clamp(0.25rem,0.8dvh,0.6rem)] text-4xl sm:text-5xl tv:text-[clamp(1.85rem,5.4dvh,4rem)] font-black text-[#FFFDF5] tabular-nums tracking-tight leading-none [text-shadow:0_3px_14px_rgba(0,0,0,0.92),0_1px_4px_rgba(0,0,0,0.9)]"
              dir="ltr"
            >
              {schedule.sunriseEntry.formattedTime}
            </div>

            <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#F3D478]/85 to-transparent my-2 tv:my-[clamp(0.3rem,0.9dvh,0.65rem)]" />

            <div className="text-xs sm:text-sm tv:text-[clamp(0.68rem,1.65dvh,0.9rem)] text-[#F6F2E7] font-semibold flex items-center justify-center gap-1.5 [text-shadow:0_2px_8px_rgba(0,0,0,0.92)]">
              <Clock className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
              <span>
                {schedule.isSunriseUpcoming
                  ? t.home.afterDuration(sunriseRemainingPhrase)
                  : t.home.nextSunriseAfter(sunriseRemainingPhrase)}
              </span>
            </div>
          </div>
        </button>

        {/* Centerpiece Hero: Animated Video Background + Enlarged Digital Clock + Dates + Attached Next Prayer Strip */}
        <div className="order-1 tv:order-2 tv:col-span-6 relative rounded-3xl border-2 border-[#F3D478] bg-gradient-to-b from-[#0A382E] via-[#072720] to-[#051B16] overflow-hidden shadow-[0_0_32px_rgba(243,212,120,0.28)] flex flex-col justify-between min-h-[260px] tv:min-h-0">
          {/* Instant Dark Poster + Animated Video Background for the Clock Card */}
          <img
            src="/assets/clock-bg-poster.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          />
          {!clockVideoError && (
            <video
              ref={clockVideoRef}
              autoPlay
              loop
              muted
              playsInline
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              preload="auto"
              poster="/assets/clock-bg-poster.jpg"
              aria-hidden="true"
              onLoadedData={() => {
                clockVideoRef.current?.play().catch(() => {});
              }}
              onPlaying={() => setClockVideoReady(true)}
              onError={() => setClockVideoError(true)}
              className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-opacity duration-300 ${
                clockVideoReady ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <source src="/assets/clock-bg.mp4" type="video/mp4" />
            </video>
          )}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(4,20,16,0.18)_0%,rgba(4,18,14,0.42)_100%)] pointer-events-none" />

          {/* Golden Mihrab Arch Framing the Clock Without Crossing Digits */}
          <div className="relative z-10 flex-1 min-h-0 overflow-hidden flex flex-col items-center justify-center px-4 sm:px-6 pt-5 sm:pt-6 tv:pt-[clamp(0.85rem,2.3dvh,1.5rem)] pb-2 tv:pb-[clamp(0.3rem,0.9dvh,0.7rem)] text-center">
            <svg
              viewBox="0 0 420 210"
              preserveAspectRatio="none"
              className="absolute inset-x-2.5 top-1.5 bottom-0.5 w-[calc(100%-1.25rem)] h-[calc(100%-0.5rem)] pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M10 206 V46 C10 22, 108 10, 210 4 C312 10, 410 22, 410 46 V206"
                fill="rgba(5, 26, 21, 0.14)"
                stroke="url(#center-clock-arch-gold)"
                strokeWidth="2.4"
                strokeOpacity="0.78"
                vectorEffect="non-scaling-stroke"
              />
              <defs>
                <linearGradient id="center-clock-arch-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFF2B8" />
                  <stop offset="65%" stopColor="#F3D478" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.3" />
                </linearGradient>
              </defs>
            </svg>

            <div className="relative z-10 w-full flex flex-col items-center justify-center">
              <div className="flex items-baseline justify-center gap-1.5" dir="ltr">
                <span className="text-[3.75rem] sm:text-[4.75rem] tv:text-[clamp(2.85rem,10.2dvh,6.75rem)] font-black tracking-tight text-[#FFFDF5] tabular-nums leading-none [text-shadow:0_4px_18px_rgba(0,0,0,0.92),0_1px_5px_rgba(0,0,0,0.9)]">
                  {liveClock.main}
                </span>
                {liveClock.seconds && (
                  <span className="text-3xl sm:text-4xl tv:text-[clamp(1.45rem,5dvh,3.2rem)] font-extrabold text-[#F3D478] tabular-nums leading-none [text-shadow:0_3px_12px_rgba(0,0,0,0.9)]">
                    :{liveClock.seconds}
                  </span>
                )}
              </div>

              {liveClock.period && (
                <div className="mt-0.5 text-xs sm:text-sm tv:text-[clamp(0.68rem,1.5dvh,0.92rem)] font-bold text-[#F3D478] [text-shadow:0_2px_8px_rgba(0,0,0,0.9)]">
                  {liveClock.period}
                </div>
              )}

              {/* Hijri & Gregorian Dates Clearly Contained Below Clock */}
              <div className="mt-1 tv:mt-[clamp(0.2rem,0.7dvh,0.5rem)] space-y-0.5">
                <div className="text-base sm:text-lg tv:text-[clamp(0.84rem,2.2dvh,1.42rem)] font-bold text-[#F8E4A0] leading-snug [text-shadow:0_2px_10px_rgba(0,0,0,0.92)]">
                  {hijriDate}
                </div>
                <div className="text-xs sm:text-sm tv:text-[clamp(0.72rem,1.7dvh,1.02rem)] font-semibold text-[#F6F2E7] leading-snug [text-shadow:0_2px_8px_rgba(0,0,0,0.92)]">
                  {gregorianDate}
                </div>
              </div>
            </div>
          </div>

          {/* Attached Darker Footer Strip: Next Prayer Countdown */}
          <div className="relative z-20 bg-[#041511]/82 backdrop-blur-sm border-t-2 border-[#D4AF37]/45 px-4 sm:px-6 py-2 tv:py-[clamp(0.3rem,0.95dvh,0.7rem)] shrink-0 space-y-1 tv:space-y-[clamp(0.18rem,0.55dvh,0.4rem)]">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-center">
              <PrayerIconSvg
                prayerKey={schedule.nextPrayer.key}
                className="w-4 h-4 sm:w-5 sm:h-5 text-[#F3D478] shrink-0"
              />
              <span className="text-sm sm:text-base tv:text-[clamp(0.8rem,2dvh,1.2rem)] font-bold text-[#F6F2E7]">
                {t.home.timeRemainingFor(schedule.nextPrayer.nameAr, schedule.nextPrayer.isSunrise)}
              </span>
              <span
                className="text-xl sm:text-2xl tv:text-[clamp(1.15rem,3.3dvh,2.2rem)] font-black text-[#FFF4CC] tabular-nums tracking-tight leading-none"
                dir="ltr"
              >
                {remainingHMS}
              </span>
              <PrayerIconSvg
                prayerKey={schedule.nextPrayer.key}
                className="w-4 h-4 sm:w-5 sm:h-5 text-[#F3D478] shrink-0 hidden sm:block"
              />
            </div>

            <div className="h-1.5 tv:h-[clamp(0.25rem,0.55dvh,0.4rem)] w-full rounded-full bg-[#07261F] overflow-hidden border border-[#D4AF37]/25">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#FFF1B8] via-[#F3D478] to-[#C89B3C] transition-all duration-500"
                style={{ width: `${schedule.progressPercent}%` }}
              />
            </div>

            <div className="text-center text-xs tv:text-[clamp(0.68rem,1.6dvh,0.9rem)] font-semibold text-[#F3D478]">
              {t.home.afterDuration(remainingPhrase)}
            </div>
          </div>
        </div>

        {/* Flank 2: Residence & Nearest Mosque Picker + Daily Verse ("آية اليوم") + Qibla */}
        <div className="order-3 tv:order-3 tv:col-span-3 relative rounded-3xl border-2 border-[#F3D478] bg-[#06231D]/90 overflow-hidden min-h-[195px] tv:min-h-0 flex flex-col justify-between p-3 tv:p-[clamp(0.45rem,1.25dvh,0.95rem)] text-center shadow-[0_0_22px_rgba(243,212,120,0.22)]">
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

          {/* Golden Mihrab Arch Silhouette Overlay */}
          <svg
            viewBox="0 0 320 260"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M10 256 V130 C10 68, 86 34, 160 8 C234 34, 310 68, 310 130 V256"
              fill="none"
              stroke="url(#flank-arch-gold)"
              strokeWidth="2.6"
              strokeOpacity="0.65"
              vectorEffect="non-scaling-stroke"
            />
            <defs>
              <linearGradient id="flank-arch-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF0B3" stopOpacity="0.92" />
                <stop offset="50%" stopColor="#F3D478" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#FFF0B3" stopOpacity="0.92" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(5,26,21,0.26)_0%,rgba(4,20,16,0.48)_100%)]" />

          {/* Residence City & Nearest Mosque Selector Button */}
          <div className="relative z-10 flex flex-col items-center gap-1 shrink-0">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={onOpenCityModal}
              className="min-h-[34px] tv:min-h-[clamp(1.85rem,4.1dvh,2.35rem)] max-w-full px-3 py-1 rounded-2xl border-2 border-[#F3D478]/90 bg-[#051F19]/82 backdrop-blur-md text-[#F8E4A0] text-xs sm:text-sm tv:text-[clamp(0.7rem,1.6dvh,0.88rem)] font-bold flex items-center gap-1.5 hover:border-[#FFF1B8] hover:bg-[#082C25] transition-all cursor-pointer shadow-[0_0_14px_rgba(243,212,120,0.22)]"
            >
              {settings.city.isCustomGps ? (
                <Navigation className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
              )}
              <span className="truncate">
                {cityLabel.mosqueName
                  ? `${cityLabel.mosqueName} · ${cityLabel.name}`
                  : cityLabel.name}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
            </button>
          </div>

          {/* Daily Verse ("آية اليوم") Showcase in Place of Jumuah Card */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center py-1 px-1 min-h-0">
            <div className="flex items-center justify-center gap-2 mb-1">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setVerseOffset((v) => v - 1)}
                aria-label={t.home.prev}
                title={t.home.prev}
                className="w-6 h-6 tv:w-[clamp(1.35rem,3dvh,1.75rem)] tv:h-[clamp(1.35rem,3dvh,1.75rem)] rounded-lg border border-[#F3D478]/75 bg-[#051F19]/75 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center transition-colors cursor-pointer"
              >
                {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
              </button>

              <div className="inline-flex items-center gap-1.5 text-sm sm:text-base tv:text-[clamp(0.85rem,2.15dvh,1.28rem)] font-bold text-[#F3D478] [text-shadow:0_2px_10px_rgba(0,0,0,0.92),0_0_4px_rgba(0,0,0,0.85)]">
                <BookOpen className="w-4 h-4 text-[#F3D478] shrink-0" />
                <span>{t.home.tabVerse}</span>
              </div>

              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setVerseOffset((v) => v + 1)}
                aria-label={t.home.next}
                title={t.home.next}
                className="w-6 h-6 tv:w-[clamp(1.35rem,3dvh,1.75rem)] tv:h-[clamp(1.35rem,3dvh,1.75rem)] rounded-lg border border-[#F3D478]/75 bg-[#051F19]/75 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center transition-colors cursor-pointer"
              >
                {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>

            <p
              dir="rtl"
              className={`font-amiri font-bold text-[#FFFDF5] leading-[1.45] [text-shadow:0_2px_12px_rgba(0,0,0,0.95),0_1px_4px_rgba(0,0,0,0.95)] line-clamp-4 ${
                isLongVerse
                  ? 'text-sm sm:text-base tv:text-[clamp(0.8rem,1.95dvh,1.15rem)]'
                  : 'text-base sm:text-lg tv:text-[clamp(0.95rem,2.35dvh,1.42rem)]'
              }`}
            >
              ﴿ {dailyVerse.text} ﴾
            </p>

            <div
              dir="rtl"
              className="mt-1 text-[11px] sm:text-xs tv:text-[clamp(0.65rem,1.45dvh,0.85rem)] font-semibold text-[#F8E4A0] [text-shadow:0_2px_8px_rgba(0,0,0,0.95)]"
            >
              ({dailyVerse.reference})
            </div>
          </div>

          {/* Qibla Bearing Footer */}
          <div className="relative z-10 flex flex-col items-center shrink-0">
            <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#F3D478]/85 to-transparent mb-1.5 tv:mb-[clamp(0.2rem,0.65dvh,0.45rem)]" />
            <div className="text-xs sm:text-sm tv:text-[clamp(0.68rem,1.6dvh,0.88rem)] text-[#F6F2E7] font-semibold flex items-center justify-center gap-1.5 tabular-nums [text-shadow:0_2px_8px_rgba(0,0,0,0.92)]">
              <Compass className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
              <span>
                {t.home.qiblaShort}: {schedule.qiblaBearing}°
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER ROW: 5 Obligatory Prayer Medallions (Enlarged & Proportionally Scaled for Every TV Height) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 tv:grid-cols-5 gap-3 tv:gap-[clamp(0.5rem,1.4vw,1.25rem)] items-center justify-items-center min-h-0">
        {fivePrayers.map((entry, idx) => {
          const isHighlighted = entry.isNext;
          const isLastOddMobile = idx === 4 ? 'col-span-2 sm:col-span-1' : '';
          return (
            <button
              key={entry.key}
              type="button"
              data-tv-focusable="true"
              onClick={() => onPrayerCardSelect(entry)}
              className={`${isLastOddMobile} group relative aspect-square w-full max-w-[180px] sm:max-w-[208px] tv:w-[min(100%,27dvh)] lg:tv:w-[min(100%,28dvh)] xl:tv:w-[min(100%,29dvh)] tv:max-w-[288px] rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                isHighlighted
                  ? 'scale-[1.06] drop-shadow-[0_0_24px_rgba(248,228,160,0.92)]'
                  : 'drop-shadow-[0_4px_14px_rgba(0,0,0,0.62)] hover:scale-[1.03]'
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
                {/* Soft Inner Plaque Tint for High Contrast & Next-Prayer Golden Aura */}
                <div
                  className={`absolute inset-[18%] rounded-full pointer-events-none ${
                    isHighlighted
                      ? 'bg-[radial-gradient(circle,rgba(255,244,196,0.92)_0%,rgba(243,212,120,0.64)_72%,transparent_100%)]'
                      : 'bg-[radial-gradient(circle,rgba(255,250,238,0.78)_0%,rgba(245,235,214,0.48)_72%,transparent_100%)]'
                  }`}
                />
              </div>

              {/* Prayer Icon, Name & Enlarged Time Centered Cleanly Inside the Star Medallion */}
              <div className="relative z-10 w-full h-full px-[16%] py-[14%] flex flex-col items-center justify-center text-center gap-0.5 tv:gap-[clamp(0.1rem,0.35dvh,0.3rem)]">
                <PrayerIconSvg
                  prayerKey={entry.key}
                  className={`w-6 h-6 tv:w-[clamp(1.1rem,2.9dvh,2rem)] tv:h-[clamp(1.1rem,2.9dvh,2rem)] shrink-0 ${
                    isHighlighted ? 'text-[#7A540E]' : 'text-[#14473B]'
                  }`}
                />

                <div className="text-base sm:text-lg tv:text-[clamp(0.85rem,2.35dvh,1.5rem)] font-extrabold text-[#06241D] leading-tight">
                  {entry.nameAr}
                </div>

                <div
                  className="text-[1.45rem] sm:text-[1.7rem] tv:text-[clamp(1.15rem,3.4dvh,2.35rem)] font-black tabular-nums tracking-tight text-[#041612] leading-none"
                  dir="ltr"
                >
                  {entry.formattedTime}
                </div>

                {isHighlighted && (
                  <div className="mt-0.5 px-2 py-0.5 rounded-md bg-[#06241D] text-[#F8E4A0] text-[10px] sm:text-xs tv:text-[clamp(0.58rem,1.3dvh,0.8rem)] font-bold leading-none whitespace-nowrap shadow-sm">
                    {t.home.upcomingLabel}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
