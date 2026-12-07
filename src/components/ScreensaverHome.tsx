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
    <div className="w-full space-y-3.5 tv:space-y-0 tv:h-full tv:grid tv:grid-rows-[minmax(0,1.15fr)_auto_minmax(0,0.85fr)] tv:gap-2.5 lg:gap-3.5 xl:gap-4">
      {/* HERO SECTION: Arch Mosque Scene + City/Dates + Arch Live Clock */}
      <div className="grid grid-cols-1 tv:grid-cols-12 gap-3 tv:gap-3 lg:gap-4 items-stretch min-h-0">
        {/* Mosque Pointed Arch Hero + City & Dates (8 cols on TV/Desktop) */}
        <div className="tv:col-span-8 relative rounded-3xl border border-[#D4AF37]/35 bg-[#06231D]/90 overflow-hidden min-h-[210px] tv:min-h-0 flex flex-col justify-between shadow-2xl">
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
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#041814]/85 to-transparent pointer-events-none" />

          {/* Foreground Info */}
          <div className="relative z-10 p-4 tv:p-4 lg:p-6 flex flex-col justify-between h-full gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={onOpenCityModal}
                className="min-h-[40px] tv:min-h-[42px] px-3.5 py-1.5 rounded-2xl border border-[#D4AF37]/50 bg-[#051F19]/85 backdrop-blur-md text-[#F8E4A0] text-sm tv:text-base font-bold flex items-center gap-2 hover:border-[#F3D478] hover:bg-[#082C25] transition-all cursor-pointer shadow-lg"
              >
                <MapPin className="w-4 h-4 text-[#F3D478] shrink-0" />
                <span>{settings.city.nameAr}</span>
                <ChevronDown className="w-4 h-4 text-[#D4AF37]" />
              </button>

              <div className="tv:hidden text-xs text-[#F8E4A0] bg-[#051F19]/85 border border-[#D4AF37]/30 rounded-xl px-3 py-1.5 backdrop-blur-md">
                {schedule.nextPrayer.isSunrise ? 'الشروق' : `صلاة ${schedule.nextPrayer.nameAr}`} بعد{' '}
                <span className="font-bold tabular-nums">{remainingPhrase}</span>
              </div>
            </div>

            {/* Dates & Ornament */}
            <div className="space-y-1 max-w-md">
              <div className="flex items-center gap-2 text-sm tv:text-base lg:text-lg font-bold text-[#F6F2E7] drop-shadow">
                <Calendar className="w-4 h-4 lg:w-5 lg:h-5 text-[#F3D478] shrink-0" />
                <span>{gregorianDate}</span>
              </div>
              <div className="text-xs tv:text-sm lg:text-base font-medium text-[#F3D478] pr-6 drop-shadow">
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

        {/* Arch Digital Clock & Next Prayer Countdown (4 cols on TV/Desktop) */}
        <div className="tv:col-span-4 rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#093229]/90 via-[#07261F]/95 to-[#051C17] p-3.5 tv:p-3.5 lg:p-5 flex flex-col items-center justify-between text-center relative overflow-hidden shadow-2xl min-h-0">
          {/* Pointed Islamic Arch SVG around Clock */}
          <div className="relative w-full max-w-[230px] lg:max-w-[260px] mx-auto pt-3 pb-2 px-3 flex flex-col items-center justify-center flex-1 min-h-0">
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

            <div className="relative z-10 pt-3 tv:pt-2">
              <div className="flex items-baseline justify-center gap-1" dir="ltr">
                <span className="text-4xl sm:text-5xl tv:text-[2.65rem] lg:text-[3.5rem] xl:text-[4.1rem] font-extrabold tracking-tight text-[#F6F2E7] tabular-nums leading-none">
                  {liveClock.main}
                </span>
                {liveClock.seconds && (
                  <span className="text-lg tv:text-base lg:text-xl font-bold text-[#F3D478] tabular-nums">
                    :{liveClock.seconds}
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center justify-center gap-2 text-xs lg:text-sm text-[#B7C9C3]">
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
          <div className="w-full pt-2 border-t border-[#D4AF37]/20 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between text-xs lg:text-sm">
              <span className="text-[#B7C9C3] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>
                  {schedule.nextPrayer.isSunrise
                    ? 'المتبقي للشروق'
                    : `المتبقي لـ${schedule.nextPrayer.nameAr}`}
                </span>
              </span>
              <span className="font-bold text-[#F3D478] tabular-nums" dir="ltr">
                {remainingHMS}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#041713] overflow-hidden border border-[#D4AF37]/15">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#F8E4A0] to-[#C89B3C] transition-all duration-500"
                style={{ width: `${schedule.progressPercent}%` }}
              />
            </div>

            <div className="text-[11px] lg:text-xs text-[#D4AF37] font-medium">
              بعد {remainingPhrase}
            </div>
          </div>
        </div>
      </div>

      {/* PRAYER TIMES ROW: 6 Cards (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 tv:grid-cols-6 gap-2.5 tv:gap-2.5 lg:gap-3.5">
        {schedule.entries.map((entry) => {
          const isHighlighted = entry.isNext;
          return (
            <button
              key={entry.key}
              type="button"
              data-tv-focusable="true"
              onClick={() => onPrayerCardSelect(entry)}
              className={`min-h-[92px] tv:min-h-[88px] lg:min-h-[112px] xl:min-h-[126px] rounded-2xl p-2.5 lg:p-3.5 flex flex-col items-center justify-center gap-1 lg:gap-1.5 transition-all cursor-pointer relative overflow-hidden ${
                isHighlighted
                  ? 'border-2 border-[#F8E4A0] bg-gradient-to-b from-[#6B5624]/85 via-[#43391B]/90 to-[#0C2F27] shadow-[0_0_28px_rgba(243,212,120,0.34)]'
                  : entry.isSunrise
                  ? 'border border-[#D4AF37]/45 bg-gradient-to-b from-[#113D32]/90 to-[#07261F]/90 hover:border-[#F3D478]'
                  : 'border border-[#D4AF37]/25 bg-[#07261F]/88 hover:border-[#D4AF37]/60 hover:bg-[#0A3128]'
              }`}
            >
              <PrayerIconSvg
                prayerKey={entry.key}
                className={`w-6 h-6 lg:w-7 lg:h-7 ${
                  isHighlighted
                    ? 'text-[#FFF1BA]'
                    : entry.isSunrise
                    ? 'text-[#F3D478]'
                    : 'text-[#D4AF37]'
                }`}
              />

              <div
                className={`text-sm lg:text-base xl:text-lg font-bold ${
                  isHighlighted ? 'text-[#FFF4CC]' : 'text-[#F6F2E7]'
                }`}
              >
                {entry.nameAr}
              </div>

              <div
                className={`text-lg lg:text-xl xl:text-2xl font-extrabold tabular-nums tracking-tight ${
                  isHighlighted ? 'text-white' : 'text-[#E8ECEA]'
                }`}
                dir="ltr"
              >
                {entry.formattedTime}
              </div>

              {isHighlighted && (
                <div className="text-[10px] lg:text-[11px] font-bold text-[#F8E4A0]">
                  الوقت القادم
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* BOTTOM SHOWCASE ROW: Independent Sunrise Card + Daily Verse / Hadith / Adhan Dua */}
      <div className="grid grid-cols-1 tv:grid-cols-12 gap-3 tv:gap-3 lg:gap-4 items-stretch min-h-0">
        {/* Independent Sunrise Card (5 cols) */}
        <div className="tv:col-span-5 relative rounded-3xl border border-[#D4AF37]/35 bg-[#07261F] overflow-hidden min-h-[130px] tv:min-h-0 flex items-center shadow-xl">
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

          <div className="relative z-10 w-full p-4 lg:p-5 flex items-center justify-between gap-3">
            <div className="hidden sm:block w-12" aria-hidden="true" />
            <div className="text-left mr-auto space-y-0.5 lg:space-y-1">
              <div className="text-xs lg:text-sm font-bold text-[#F3D478]">
                موعد الشروق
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
                    ? `بعد ${sunriseRemainingPhrase}`
                    : `الشروق القادم بعد ${sunriseRemainingPhrase}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Ornamental Verse / Hadith / Adhan Dua Card (7 cols) */}
        <div className="tv:col-span-7 relative rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#082E26]/95 to-[#051D18]/95 p-3.5 lg:p-5 flex flex-col justify-between shadow-xl overflow-hidden min-h-0">
          <OrnamentalCorner className="w-6 h-6 lg:w-7 lg:h-7 absolute top-2 right-2 rotate-90 pointer-events-none" />
          <OrnamentalCorner className="w-6 h-6 lg:w-7 lg:h-7 absolute top-2 left-2 pointer-events-none" />
          <OrnamentalCorner className="w-6 h-6 lg:w-7 lg:h-7 absolute bottom-2 right-2 rotate-180 pointer-events-none" />
          <OrnamentalCorner className="w-6 h-6 lg:w-7 lg:h-7 absolute bottom-2 left-2 -rotate-90 pointer-events-none" />

          {/* Header Tabs */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-1 shrink-0">
            <div className="flex items-center gap-1 bg-[#041814]/70 p-1 rounded-xl border border-[#D4AF37]/20">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setReflectionTab('verse')}
                className={`min-h-[34px] px-2.5 lg:px-3 py-1 rounded-lg text-xs lg:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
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
                className={`min-h-[34px] px-2.5 lg:px-3 py-1 rounded-lg text-xs lg:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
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
                className={`min-h-[34px] px-2.5 lg:px-3 py-1 rounded-lg text-xs lg:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  reflectionTab === 'dua'
                    ? 'bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19]'
                    : 'text-[#B7C9C3] hover:text-[#F8E4A0]'
                }`}
              >
                دعاء الأذان
              </button>
            </div>

            {reflectionTab !== 'dua' && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => handleCycleReflection(-1)}
                  className="min-h-[34px] min-w-[34px] rounded-lg border border-[#D4AF37]/25 bg-[#051E19]/80 text-[#F3D478] hover:border-[#F3D478] flex items-center justify-center cursor-pointer"
                  aria-label="السابق"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => handleCycleReflection(1)}
                  className="min-h-[34px] min-w-[34px] rounded-lg border border-[#D4AF37]/25 bg-[#051E19]/80 text-[#F3D478] hover:border-[#F3D478] flex items-center justify-center cursor-pointer"
                  aria-label="التالي"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Content Body */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-3 py-1 min-h-0">
            {reflectionTab === 'verse' && (
              <>
                <p className="font-amiri text-xl tv:text-xl lg:text-2xl xl:text-3xl text-[#F8E4A0] leading-snug">
                  ﴿ {activeVerse.text} ﴾
                </p>
                <div className="mt-1 text-xs text-[#B7C9C3]">
                  ({activeVerse.reference})
                </div>
              </>
            )}

            {reflectionTab === 'hadith' && (
              <>
                <p className="font-amiri text-base tv:text-base lg:text-lg xl:text-xl text-[#F6F2E7] leading-snug max-w-2xl line-clamp-3">
                  «{activeHadith.text}»
                </p>
                <div className="mt-1 text-xs text-[#D4AF37]">
                  {activeHadith.narratorAndSource}
                </div>
              </>
            )}

            {reflectionTab === 'dua' && (
              <>
                <p className="font-amiri text-base tv:text-base lg:text-lg xl:text-xl text-[#F8E4A0] leading-snug max-w-2xl line-clamp-3">
                  {ADHAN_DUA.mainDua}
                </p>
                <div className="mt-1 text-xs text-[#B7C9C3]">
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
