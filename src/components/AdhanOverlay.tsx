import React, { useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react';
import { ADHAN_DUA, DAILY_VERSES } from '../data/islamicContent';
import { TRANSLATIONS } from '../i18n/translations';
import { PrayerKey, ResolvedLanguage } from '../types';
import {
  MosqueBrandEmblem,
  OrnamentalCorner,
  VerseCartoucheOrnament,
} from './IslamicArtwork';

export type AdhanOverlayStage = 'adhan' | 'dua' | 'verse';

interface AdhanOverlayProps {
  isOpen: boolean;
  now: Date;
  lang: ResolvedLanguage;
  prayerName: string;
  prayerKey: PrayerKey;
  cityName: string;
  audioSource: 'custom' | 'builtin-fajr' | 'builtin-regular' | 'chime' | 'silent';
  showDua: boolean;
  stage: AdhanOverlayStage;
  onAdvanceToVerse: () => void;
  onStop: () => void;
}

export const AdhanOverlay: React.FC<AdhanOverlayProps> = ({
  isOpen,
  now,
  lang,
  prayerName,
  prayerKey,
  cityName,
  audioSource,
  showDua,
  stage,
  onAdvanceToVerse,
  onStop,
}) => {
  const [verseOffset, setVerseOffset] = useState(0);

  if (!isOpen) return null;

  const pack = TRANSLATIONS[lang];
  const t = pack.adhanOverlay;
  const homeT = pack.home;
  const isRtl = lang === 'ar';
  const isSunrise = prayerKey === 'sunrise';
  const isDuaStage = stage === 'dua';
  const isVerseStage = stage === 'verse';
  const showDuaBox = !isSunrise && !isVerseStage && (showDua || isDuaStage);

  const autoCycleIndex = Math.floor(now.getTime() / (5 * 60 * 1000));
  const verseIdx =
    ((autoCycleIndex + verseOffset) % DAILY_VERSES.length + DAILY_VERSES.length) %
    DAILY_VERSES.length;
  const activeVerse = DAILY_VERSES[verseIdx];

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#041814]/94 backdrop-blur-lg p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={isVerseStage ? t.verseTitle : t.adhanNow(prayerName)}
    >
      <div className="relative w-full max-w-4xl rounded-3xl border-2 border-[#F3D478] bg-gradient-to-b from-[#0A352C] via-[#07261F] to-[#051B16] p-6 sm:p-10 text-center shadow-[0_0_80px_rgba(212,175,55,0.28)]">
        <OrnamentalCorner className="w-9 h-9 absolute top-3 right-3 rotate-90" />
        <OrnamentalCorner className="w-9 h-9 absolute top-3 left-3" />
        <OrnamentalCorner className="w-9 h-9 absolute bottom-3 right-3 rotate-180" />
        <OrnamentalCorner className="w-9 h-9 absolute bottom-3 left-3 -rotate-90" />

        {isVerseStage ? (
          /* PROMINENT STAGE 3: "آية اليوم" WINDOW AFTER ADHAN DUA */
          <div className="flex flex-col items-center gap-4 sm:gap-5">
            <div className="inline-flex items-center gap-2 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] px-4 py-1.5 text-sm sm:text-base font-extrabold text-[#051E19] shadow-[0_0_16px_rgba(243,212,120,0.45)]">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span>{t.verseTitle}</span>
            </div>

            <div className="text-xs sm:text-sm text-[#D7E3DF]">
              {cityName} · {t.verseSubtitle}
            </div>

            {/* Prominent Expanded Emerald & Gold Ornamental Cartouche */}
            <div className="relative w-full min-h-[260px] sm:min-h-[320px] flex items-center justify-center my-1">
              <div className="absolute -top-[4%] -bottom-[4%] -left-[1%] -right-[1%] drop-shadow-[0_0_26px_rgba(243,212,120,0.4)] pointer-events-none">
                <VerseCartoucheOrnament className="w-full h-full object-fill select-none pointer-events-none" />
              </div>

              <div className="relative z-10 w-full px-[14%] py-10 flex flex-col items-center justify-center text-center">
                <p
                  className="font-amiri font-bold text-2xl sm:text-3xl lg:text-4xl text-[#FFF4CC] leading-[1.65] drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]"
                  dir="rtl"
                >
                  ﴿ {activeVerse.text} ﴾
                </p>
                <div className="mt-3 text-sm sm:text-base lg:text-lg font-bold text-[#F3D478] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                  ({activeVerse.reference})
                </div>
              </div>
            </div>

            {/* Controls: Browse Verses & Return Home */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setVerseOffset((v) => v - 1)}
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center gap-1.5 text-sm font-bold cursor-pointer"
                aria-label={homeT.prev}
              >
                {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span>{homeT.prev}</span>
              </button>

              <button
                type="button"
                data-tv-focusable="true"
                autoFocus
                onClick={onStop}
                className="min-h-[48px] px-7 py-3 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] font-extrabold text-base flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer shadow-[0_0_20px_rgba(243,212,120,0.35)]"
              >
                <X className="w-5 h-5" />
                <span>{t.backHomeButton}</span>
              </button>

              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setVerseOffset((v) => v + 1)}
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center gap-1.5 text-sm font-bold cursor-pointer"
                aria-label={homeT.next}
              >
                <span>{homeT.next}</span>
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ) : (
          /* STAGE 1 & STAGE 2: ADHAN & POST-ADHAN DUA */
          <div className="flex flex-col items-center gap-4">
            <MosqueBrandEmblem className="w-[128px] h-[120px] sm:w-[144px] sm:h-[134px]" />

            <div className="text-sm sm:text-base text-[#D4AF37]">{cityName}</div>

            <h2 className="font-amiri text-3xl sm:text-5xl font-bold text-[#F8E4A0] leading-tight">
              {isSunrise ? t.sunriseNow : isDuaStage ? t.duaTitle : t.adhanNow(prayerName)}
            </h2>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-[#B7C9C3]">
              {audioSource === 'silent' ? (
                <VolumeX className="w-4 h-4 text-[#D4AF37]" />
              ) : (
                <Volume2 className={`w-4 h-4 ${isDuaStage ? 'text-[#FFF1B8] animate-pulse' : 'text-[#F3D478]'}`} />
              )}
              <span>
                {isDuaStage
                  ? t.playingDua
                  : audioSource === 'custom'
                  ? t.playingCustom
                  : audioSource === 'builtin-fajr'
                  ? t.playingBuiltinFajr
                  : audioSource === 'builtin-regular'
                  ? t.playingBuiltinRegular
                  : audioSource === 'chime'
                  ? t.playingChime
                  : t.muted}
              </span>
            </div>

            {showDuaBox && (
              <div
                className={`mt-2 w-full rounded-2xl border-2 p-5 sm:p-6 space-y-2 transition-all ${
                  isDuaStage
                    ? 'border-[#FFF1B8] bg-[#09342B]/90 shadow-[0_0_28px_rgba(248,228,160,0.35)]'
                    : 'border-[#F3D478]/85 bg-[#051C17]/80'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold text-[#F3D478]">{t.duaTitle}</div>
                <p className="font-amiri text-xl sm:text-2xl leading-loose text-[#F6F2E7]" dir="rtl">
                  {ADHAN_DUA.mainDua}
                </p>
                {pack.duaTranslated && (
                  <p className="text-xs sm:text-sm text-[#D7E3DF] leading-relaxed">
                    {pack.duaTranslated}
                  </p>
                )}
                <div className="text-xs text-[#A8C0B8]">{ADHAN_DUA.source}</div>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
              {!isSunrise && (
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={onAdvanceToVerse}
                  className="min-h-[48px] px-5 py-3 rounded-xl border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] font-bold text-sm sm:text-base flex items-center gap-2 transition-all cursor-pointer"
                >
                  <BookOpen className="w-5 h-5" />
                  <span>{t.showVerseButton}</span>
                </button>
              )}

              <button
                type="button"
                data-tv-focusable="true"
                autoFocus
                onClick={onStop}
                className="min-h-[48px] px-7 py-3 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] font-bold text-base flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
                <span>{t.stopButton}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
