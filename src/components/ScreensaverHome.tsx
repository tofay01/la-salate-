import React, { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
} from 'lucide-react';
import {
  ADHAN_DUA,
  DAILY_HADITHS,
  DAILY_VERSES,
  getDayOfYear,
} from '../data/islamicContent';
import { AppSettings, PrayerEntry, PrayerScheduleSummary } from '../types';
import {
  formatArabicDurationPhrase,
  formatCountdownHMS,
  formatGregorianDateAr,
  formatHijriDateAr,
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
  settings: AppSettings;
  schedule: PrayerScheduleSummary;
  onOpenCityModal: () => void;
  onPrayerCardSelect: (entry: PrayerEntry) => void;
}

type ReflectionTab = 'verse' | 'hadith' | 'dua';

export const ScreensaverHome: React.FC<ScreensaverHomeProps> = ({
  now,
  settings,
  schedule,
  onOpenCityModal,
  onPrayerCardSelect,
}) => {
  const [reflectionTab, setReflectionTab] = useState<ReflectionTab>('verse');
  const [verseOffset, setVerseOffset] = useState(0);
  const [hadithOffset, setHadithOffset] = useState(0);
  const [mosqueImgError, setMosqueImgError] = useState(false);
  const [sunriseImgError, setSunriseImgError] = useState(false);

  const daySeed = getDayOfYear(now);
  const verseIdx = ((daySeed - 1 + verseOffset) % DAILY_VERSES.length + DAILY_VERSES.length) % DAILY_VERSES.length;
  const hadithIdx = ((daySeed - 1 + hadithOffset) % DAILY_HADITHS.length + DAILY_HADITHS.length) % DAILY_HADITHS.length;

  const activeVerse = DAILY_VERSES[verseIdx];
  const activeHadith = DAILY_HADITHS[hadithIdx];

  const liveClock = formatLiveClock(now, settings.use24Hour, settings.showSeconds);
  const gregorianDate = formatGregorianDateAr(now);
  const hijriDate = formatHijriDateAr(now, settings.hijriOffset);

  const remainingHMS = formatCountdownHMS(schedule.remainingMs);
  const remainingPhrase = formatArabicDurationPhrase(schedule.remainingMs);
  const sunriseRemainingPhrase = formatArabicDurationPhrase(schedule.sunriseRemainingMs);

  const handleCycleReflection = (delta: number) => {
    if (reflectionTab === 'verse') {
      setVerseOffset((v) => v + delta);
    } else if (reflectionTab === 'hadith') {
      setHadithOffset((v) => v + delta);
    }
  };

  return (
    <div className="w-full space-y-4 sm:space-y-5">
      {/* HERO SECTION: Arch Mosque Scene + City/Dates + Arch Live Clock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* Mosque Pointed Arch Hero + City & Dates (8 cols on TV/Desktop) */}
        <div className="lg:col-span-8 relative rounded-3xl border border-[#D4AF37]/35 bg-[#06231D]/90 overflow-hidden min-h-[250px] sm:min-h-[290px] xl:min-h-[320px] flex flex-col justify-between shadow-2xl">
          {/* Mosque Artwork Backdrop (with SVG fallback) */}
          <MosqueSunsetArtwork className="absolute inset-0 w-full h-full object-cover" />
          {!mosqueImgError && (
            <img
              src="/assets/aistudio/______________-780x470_1d4b9653.jpg"
              alt="صورة المسجد"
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
              strokeWidth="2.5"
            />
            <defs>
              <linearGradient id="hero-arch-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F8E4A0" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#F3D478" stopOpacity="0.8" />
              </linearGradient>
            </defs>
          </svg>

          {/* Contrast Scrim for Dates & City */}
          <div className="absolute inset-0 bg-gradient-to-l from-[#041814]/88 via-[#06241E]/40 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#041814]/85 to-transparent pointer-events-none" />

          {/* Foreground Info (Aligned Right in RTL, matching reference layout) */}
          <div className="relative z-10 p-5 sm:p-7 flex flex-col justify-between h-full gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* City Selector Pill-Button (Functional Trigger) */}
              <button
                type="button"
                data-tv-focusable="true"
                onClick={onOpenCityModal}
                className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#D4AF37]/50 bg-[#051F19]/85 backdrop-blur-md text-[#F8E4A0] text-sm sm:text-base font-bold flex items-center gap-2.5 hover:border-[#F3D478] hover:bg-[#082C25] transition-all cursor-pointer shadow-lg"
              >
                <MapPin className="w-4 h-4 text-[#F3D478] shrink-0" />
                <span>{settings.city.nameAr}</span>
                <ChevronDown className="w-4 h-4 text-[#D4AF37]" />
              </button>

              {/* Next Prayer Countdown Summary (Mobile/Tablet quick pill) */}
              <div className="lg:hidden text-xs sm:text-sm text-[#F8E4A0] bg-[#051F19]/85 border border-[#D4AF37]/30 rounded-xl px-3 py-1.5 backdrop-blur-md">
                {schedule.nextPrayer.isSunrise ? 'الشروق' : `صلاة ${schedule.nextPrayer.nameAr}`} بعد{' '}
                <span className="font-bold tabular-nums">{remainingPhrase}</span>
              </div>
            </div>

            {/* Dates & Ornament */}
            <div className="space-y-2 max-w-md">
              <div className="flex items-center gap-2.5 text-base sm:text-xl font-bold text-[#F6F2E7] drop-shadow">
                <Calendar className="w-5 h-5 text-[#F3D478] shrink-0" />
                <span>{gregorianDate}</span>
              </div>
              <div className="text-sm sm:text-lg font-medium text-[#F3D478] pr-7 drop-shadow">
                {hijriDate}
              </div>

              {/* Ornamental Gold Divider */}
              <div className="pt-2 flex items-center gap-2 opacity-80" aria-hidden="true">
                <div className="h-px flex-1 bg-gradient-to-l from-[#D4AF37]/75 to-transparent" />
                <div className="w-2 h-2 rotate-45 border border-[#F3D478] bg-[#D4AF37]/40" />
                <div className="h-px flex-1 bg-gradient-to-r from-[#D4AF37]/75 to-transparent" />
              </div>
            </div>
          </div>
        </div>

        {/* Arch Digital Clock & Next Prayer Countdown (4 cols on TV/Desktop) */}
        <div className="lg:col-span-4 rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#093229]/90 via-[#07261F]/95 to-[#051C17] p-5 sm:p-6 flex flex-col items-center justify-between text-center relative overflow-hidden shadow-2xl">
          {/* Pointed Islamic Arch SVG around Clock */}
          <div className="relative w-full max-w-[270px] mx-auto pt-4 pb-3 px-4 flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 260 175"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M12 172 V84 C12 48, 72 26, 130 6 C188 26, 248 48, 248 84 V172"
                fill="rgba(5, 28, 23, 0.55)"
                stroke="url(#clock-arch-gold)"
                strokeWidth="2"
              />
              <defs>
                <linearGradient id="clock-arch-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F8E4A0" />
                  <stop offset="65%" stopColor="#D4AF37" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.1" />
                </linearGradient>
              </defs>
            </svg>

            <div className="relative z-10 pt-5">
              <div className="flex items-baseline justify-center gap-1.5" dir="ltr">
                <span className="text-5xl sm:text-6xl xl:text-[4.25rem] font-extrabold tracking-tight text-[#F6F2E7] tabular-nums leading-none">
                  {liveClock.main}
                </span>
                {liveClock.seconds && (
                  <span className="text-xl sm:text-2xl font-bold text-[#F3D478] tabular-nums">
                    :{liveClock.seconds}
                  </span>
                )}
              </div>
              <div className="mt-2 flex items-center justify-center gap-2 text-sm text-[#B7C9C3]">
                <span>الوقت الحالي</span>
                {liveClock.period && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F3D478] font-semibold">{liveClock.period}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Remaining Time for Next Prayer */}
          <div className="w-full pt-3 border-t border-[#D4AF37]/20 space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-[#B7C9C3] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#D4AF37]" />
                <span>
                  {schedule.nextPrayer.isSunrise
                    ? 'المتبقي للشروق'
                    : `المتبقي لصلاة ${schedule.nextPrayer.nameAr}`}
                </span>
              </span>
              <span className="font-bold text-[#F3D478] tabular-nums" dir="ltr">
                {remainingHMS}
              </span>
            </div>

            {/* Golden Progress Line */}
            <div className="h-1.5 w-full rounded-full bg-[#041713] overflow-hidden border border-[#D4AF37]/15">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#F8E4A0] to-[#C89B3C] transition-all duration-500"
                style={{ width: `${schedule.progressPercent}%` }}
              />
            </div>

            <div className="text-xs text-[#D4AF37] font-medium">
              بعد {remainingPhrase}
            </div>
          </div>
        </div>
      </div>

      {/* PRAYER TIMES ROW: 6 Cards (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {schedule.entries.map((entry) => {
          const isHighlighted = entry.isNext;
          return (
            <button
              key={entry.key}
              type="button"
              data-tv-focusable="true"
              onClick={() => onPrayerCardSelect(entry)}
              className={`min-h-[118px] sm:min-h-[132px] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer relative overflow-hidden ${
                isHighlighted
                  ? 'border-2 border-[#F8E4A0] bg-gradient-to-b from-[#6B5624]/85 via-[#43391B]/90 to-[#0C2F27] shadow-[0_0_32px_rgba(243,212,120,0.34)]'
                  : entry.isSunrise
                  ? 'border border-[#D4AF37]/45 bg-gradient-to-b from-[#113D32]/90 to-[#07261F]/90 hover:border-[#F3D478]'
                  : 'border border-[#D4AF37]/25 bg-[#07261F]/88 hover:border-[#D4AF37]/60 hover:bg-[#0A3128]'
              }`}
            >
              <PrayerIconSvg
                prayerKey={entry.key}
                className={`w-7 h-7 sm:w-8 sm:h-8 ${
                  isHighlighted
                    ? 'text-[#FFF1BA]'
                    : entry.isSunrise
                    ? 'text-[#F3D478]'
                    : 'text-[#D4AF37]'
                }`}
              />

              <div
                className={`text-base sm:text-lg font-bold ${
                  isHighlighted ? 'text-[#FFF4CC]' : 'text-[#F6F2E7]'
                }`}
              >
                {entry.nameAr}
              </div>

              <div
                className={`text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight ${
                  isHighlighted ? 'text-white' : 'text-[#E8ECEA]'
                }`}
                dir="ltr"
              >
                {entry.formattedTime}
              </div>

              {isHighlighted && (
                <div className="text-[11px] font-bold text-[#F8E4A0]">
                  الوقت القادم
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* BOTTOM SHOWCASE ROW: Independent Sunrise Card + Daily Verse / Hadith / Adhan Dua */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* Independent Sunrise Card (5 cols) */}
        <div className="lg:col-span-5 relative rounded-3xl border border-[#D4AF37]/35 bg-[#07261F] overflow-hidden min-h-[168px] flex items-center shadow-xl">
          <SunriseHorizonArtwork className="absolute inset-0 w-full h-full object-cover" />
          {!sunriseImgError && (
            <img
              src="/assets/aistudio/___-______-____-_____-_____-______-____1d311b5b.jpg"
              alt="شروق الشمس"
              referrerPolicy="no-referrer"
              onError={() => setSunriseImgError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#051E19]/92 via-[#06241E]/60 to-transparent pointer-events-none" />

          <div className="relative z-10 w-full p-5 sm:p-6 flex items-center justify-between gap-4">
            <div className="hidden sm:block w-16" aria-hidden="true" />
            <div className="text-left sm:text-center lg:text-left mr-auto space-y-1.5">
              <div className="text-sm sm:text-base font-bold text-[#F3D478]">
                موعد الشروق
              </div>
              <div
                className="text-4xl sm:text-5xl font-extrabold text-[#F6F2E7] tabular-nums tracking-tight"
                dir="ltr"
              >
                {schedule.sunriseEntry.formattedTime}
              </div>
              <div className="text-xs sm:text-sm text-[#D7E3DF] flex items-center justify-end gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#F3D478]" />
                <span>
                  {schedule.isSunriseUpcoming
                    ? `بعد ${sunriseRemainingPhrase}`
                    : `الشروق القادم بعد ${sunriseRemainingPhrase}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Ornamental Verse / Hadith / Adhan Dua Card (7 cols) */}
        <div className="lg:col-span-7 relative rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#082E26]/95 to-[#051D18]/95 p-5 sm:p-6 flex flex-col justify-between shadow-xl overflow-hidden">
          <OrnamentalCorner className="w-7 h-7 sm:w-8 sm:h-8 absolute top-2.5 right-2.5 rotate-90 pointer-events-none" />
          <OrnamentalCorner className="w-7 h-7 sm:w-8 sm:h-8 absolute top-2.5 left-2.5 pointer-events-none" />
          <OrnamentalCorner className="w-7 h-7 sm:w-8 sm:h-8 absolute bottom-2.5 right-2.5 rotate-180 pointer-events-none" />
          <OrnamentalCorner className="w-7 h-7 sm:w-8 sm:h-8 absolute bottom-2.5 left-2.5 -rotate-90 pointer-events-none" />

          {/* Header Tabs */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-2">
            <div className="flex items-center gap-1.5 bg-[#041814]/70 p-1 rounded-xl border border-[#D4AF37]/20">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setReflectionTab('verse')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  reflectionTab === 'verse'
                    ? 'bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19]'
                    : 'text-[#B7C9C3] hover:text-[#F8E4A0]'
                }`}
              >
                آية اليوم
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setReflectionTab('hadith')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  reflectionTab === 'hadith'
                    ? 'bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19]'
                    : 'text-[#B7C9C3] hover:text-[#F8E4A0]'
                }`}
              >
                حديث نبوي
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setReflectionTab('dua')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  reflectionTab === 'dua'
                    ? 'bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19]'
                    : 'text-[#B7C9C3] hover:text-[#F8E4A0]'
                }`}
              >
                دعاء الأذان
              </button>
            </div>

            {reflectionTab !== 'dua' && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => handleCycleReflection(-1)}
                  className="min-h-[38px] min-w-[38px] rounded-lg border border-[#D4AF37]/25 bg-[#051E19]/80 text-[#F3D478] hover:border-[#F3D478] flex items-center justify-center cursor-pointer"
                  aria-label="السابق"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => handleCycleReflection(1)}
                  className="min-h-[38px] min-w-[38px] rounded-lg border border-[#D4AF37]/25 bg-[#051E19]/80 text-[#F3D478] hover:border-[#F3D478] flex items-center justify-center cursor-pointer"
                  aria-label="التالي"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Content Body */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-3 py-2">
            {reflectionTab === 'verse' && (
              <>
                <p className="font-amiri text-2xl sm:text-3xl text-[#F8E4A0] leading-relaxed">
                  ﴿ {activeVerse.text} ﴾
                </p>
                <div className="mt-2 text-xs sm:text-sm text-[#B7C9C3]">
                  ({activeVerse.reference})
                </div>
              </>
            )}

            {reflectionTab === 'hadith' && (
              <>
                <p className="font-amiri text-lg sm:text-xl text-[#F6F2E7] leading-relaxed max-w-2xl">
                  «{activeHadith.text}»
                </p>
                <div className="mt-2 text-xs sm:text-sm text-[#D4AF37]">
                  {activeHadith.narratorAndSource}
                </div>
              </>
            )}

            {reflectionTab === 'dua' && (
              <>
                <p className="font-amiri text-lg sm:text-xl text-[#F8E4A0] leading-relaxed max-w-2xl">
                  {ADHAN_DUA.mainDua}
                </p>
                <div className="mt-2 text-xs text-[#B7C9C3]">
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
