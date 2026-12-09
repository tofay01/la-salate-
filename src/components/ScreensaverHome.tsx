import React, { useState } from 'react';
import { ChevronDown, Clock, Compass, MapPin, Navigation } from 'lucide-react';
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
  const [mosqueImgError, setMosqueImgError] = useState(false);
  const [sunriseImgError, setSunriseImgError] = useState(false);

  const t = TRANSLATIONS[lang];
  const cityLabel = getCityDisplayName(settings.city, lang);

  const liveClock = formatLiveClock(now, settings.use24Hour, settings.showSeconds, lang);
  const gregorianDate = formatGregorianDate(now, lang);
  const hijriDate = formatHijriDate(now, settings.hijriOffset, lang);

  const remainingHMS = formatCountdownHMS(schedule.remainingMs);
  const remainingPhrase = formatDurationPhrase(schedule.remainingMs, lang);
  const sunriseRemainingPhrase = formatDurationPhrase(schedule.sunriseRemainingMs, lang);

  const fivePrayers = schedule.entries.filter((entry) => !entry.isSunrise);

  return (
    <div className="w-full space-y-4 tv:space-y-0 tv:h-full tv:grid tv:grid-rows-[minmax(0,0.98fr)_minmax(0,1.02fr)] tv:gap-[clamp(0.45rem,1.4dvh,1.15rem)]">
      {/* UPPER HERO: Sunrise Flank + Giant Central Clock Card + Mosque/Jumuah Flank */}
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
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,28,23,0.72)_0%,rgba(4,20,16,0.86)_100%)] pointer-events-none" />

          <div className="relative z-10 w-full flex flex-col items-center justify-center">
            <div className="text-xl sm:text-2xl tv:text-[clamp(1rem,2.6dvh,1.75rem)] font-bold text-[#F3D478] drop-shadow">
              {t.home.sunriseTitle}
            </div>

            <div
              className="mt-1.5 tv:mt-[clamp(0.25rem,0.8dvh,0.6rem)] text-4xl sm:text-5xl tv:text-[clamp(1.85rem,5.4dvh,4rem)] font-black text-[#FFFDF5] tabular-nums tracking-tight leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
              dir="ltr"
            >
              {schedule.sunriseEntry.formattedTime}
            </div>

            <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#F3D478]/80 to-transparent my-2 tv:my-[clamp(0.3rem,0.9dvh,0.65rem)]" />

            <div className="text-xs sm:text-sm tv:text-[clamp(0.68rem,1.65dvh,0.9rem)] text-[#D7E3DF] flex items-center justify-center gap-1.5 drop-shadow">
              <Clock className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
              <span>
                {schedule.isSunriseUpcoming
                  ? t.home.afterDuration(sunriseRemainingPhrase)
                  : t.home.nextSunriseAfter(sunriseRemainingPhrase)}
              </span>
            </div>
          </div>
        </button>

        {/* Centerpiece Hero: Digital Clock + Dates (Clear of Arch) + Attached Next Prayer Strip */}
        <div className="order-1 tv:order-2 tv:col-span-6 relative rounded-3xl border-2 border-[#F3D478] bg-gradient-to-b from-[#0A382E]/96 via-[#072720]/96 to-[#051B16] overflow-hidden shadow-[0_0_32px_rgba(243,212,120,0.28)] flex flex-col justify-between min-h-[245px] tv:min-h-0">
          {/* Golden Mihrab Arch Framing the Clock Without Crossing Digits */}
          <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col items-center justify-center px-4 sm:px-6 pt-7 sm:pt-8 tv:pt-[clamp(1.25rem,3.4dvh,2.2rem)] pb-2 tv:pb-[clamp(0.35rem,1dvh,0.75rem)] text-center">
            <svg
              viewBox="0 0 420 210"
              preserveAspectRatio="none"
              className="absolute inset-x-2.5 top-1.5 bottom-0.5 w-[calc(100%-1.25rem)] h-[calc(100%-0.5rem)] pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M10 206 V46 C10 22, 108 10, 210 4 C312 10, 410 22, 410 46 V206"
                fill="rgba(5, 26, 21, 0.44)"
                stroke="url(#center-clock-arch-gold)"
                strokeWidth="2.4"
                strokeOpacity="0.68"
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
                <span className="text-5xl sm:text-6xl tv:text-[clamp(2.35rem,7.6dvh,5.25rem)] font-black tracking-tight text-[#FFFDF5] tabular-nums leading-none drop-shadow-[0_3px_14px_rgba(0,0,0,0.55)]">
                  {liveClock.main}
                </span>
                {liveClock.seconds && (
                  <span className="text-2xl sm:text-3xl tv:text-[clamp(1.2rem,3.8dvh,2.6rem)] font-extrabold text-[#F3D478] tabular-nums leading-none">
                    :{liveClock.seconds}
                  </span>
                )}
              </div>

              {liveClock.period && (
                <div className="mt-0.5 text-xs sm:text-sm tv:text-[clamp(0.65rem,1.45dvh,0.875rem)] font-bold text-[#F3D478]">
                  {liveClock.period}
                </div>
              )}

              {/* Hijri & Gregorian Dates Clearly Contained Below Clock */}
              <div className="mt-1.5 tv:mt-[clamp(0.25rem,0.9dvh,0.65rem)] space-y-0.5">
                <div className="text-base sm:text-lg tv:text-[clamp(0.82rem,2.15dvh,1.4rem)] font-bold text-[#F8E4A0] leading-snug drop-shadow">
                  {hijriDate}
                </div>
                <div className="text-xs sm:text-sm tv:text-[clamp(0.72rem,1.7dvh,1.02rem)] font-medium text-[#E2ECE9] leading-snug">
                  {gregorianDate}
                </div>
              </div>
            </div>
          </div>

          {/* Attached Darker Footer Strip: Next Prayer Countdown */}
          <div className="relative z-20 bg-[#041511]/96 border-t-2 border-[#D4AF37]/45 px-4 sm:px-6 py-2 tv:py-[clamp(0.32rem,1.05dvh,0.75rem)] shrink-0 space-y-1 tv:space-y-[clamp(0.2rem,0.6dvh,0.45rem)]">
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

        {/* Flank 2: Mosque Arch Scene + City Picker + Jumuah ("الجمعة") */}
        <div className="order-3 tv:order-3 tv:col-span-3 relative rounded-3xl border-2 border-[#F3D478] bg-[#06231D]/90 overflow-hidden min-h-[170px] tv:min-h-0 flex flex-col justify-between p-3.5 tv:p-[clamp(0.45rem,1.3dvh,1rem)] text-center shadow-[0_0_22px_rgba(243,212,120,0.22)]">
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

          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(5,26,21,0.72)_0%,rgba(4,20,16,0.88)_100%)]" />

          {/* City Selector Pill */}
          <div className="relative z-10 flex justify-center">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={onOpenCityModal}
              className="min-h-[36px] tv:min-h-[clamp(1.9rem,4.4dvh,2.4rem)] max-w-full px-3 py-1 rounded-2xl border-2 border-[#F3D478]/90 bg-[#051F19]/88 backdrop-blur-md text-[#F8E4A0] text-xs sm:text-sm tv:text-[clamp(0.7rem,1.65dvh,0.9rem)] font-bold flex items-center gap-1.5 hover:border-[#FFF1B8] hover:bg-[#082C25] transition-all cursor-pointer shadow-[0_0_14px_rgba(243,212,120,0.22)]"
            >
              {settings.city.isCustomGps ? (
                <Navigation className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
              )}
              <span className="truncate">{cityLabel.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
            </button>
          </div>

          {/* Jumuah Time Showcase */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center py-0.5">
            <div className="text-xl sm:text-2xl tv:text-[clamp(1rem,2.6dvh,1.75rem)] font-bold text-[#F3D478] drop-shadow">
              {t.home.jumuahTitle}
            </div>

            <div
              className="mt-1 tv:mt-[clamp(0.2rem,0.7dvh,0.5rem)] text-4xl sm:text-5xl tv:text-[clamp(1.85rem,5.4dvh,4rem)] font-black text-[#FFFDF5] tabular-nums tracking-tight leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
              dir="ltr"
            >
              {schedule.jumuahFormattedTime}
            </div>

            <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#F3D478]/80 to-transparent my-2 tv:my-[clamp(0.25rem,0.8dvh,0.55rem)]" />

            <div className="text-xs sm:text-sm tv:text-[clamp(0.68rem,1.65dvh,0.9rem)] text-[#D7E3DF] flex items-center justify-center gap-1.5 tabular-nums">
              <Compass className="w-3.5 h-3.5 text-[#F3D478] shrink-0" />
              <span>
                {t.home.qiblaShort}: {schedule.qiblaBearing}°
              </span>
            </div>
          </div>

          <div className="h-0.5" aria-hidden="true" />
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
