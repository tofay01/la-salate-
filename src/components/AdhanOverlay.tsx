import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Clock, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { ADHAN_DUA, POST_PRAYER_ADHKAR } from '../data/islamicContent';
import { TRANSLATIONS } from '../i18n/translations';
import { PrayerKey, ResolvedLanguage } from '../types';
import {
  MosqueBrandEmblem,
  OrnamentalCorner,
} from './IslamicArtwork';

export type AdhanOverlayStage = 'adhan' | 'dua' | 'adhkar';

const ADHKAR_STEP_SECONDS = 5;
const ADHKAR_TOTAL_SECONDS = POST_PRAYER_ADHKAR.length * ADHKAR_STEP_SECONDS; // 45s

interface AdhanOverlayProps {
  isOpen: boolean;
  lang: ResolvedLanguage;
  prayerName: string;
  prayerKey: PrayerKey;
  cityName: string;
  audioSource: 'custom' | 'builtin-fajr' | 'builtin-regular' | 'chime' | 'silent';
  showDua: boolean;
  stage: AdhanOverlayStage;
  onAdvanceToDua: () => void;
  onAdvanceToAdhkar: () => void;
  onStop: () => void;
}

export const AdhanOverlay: React.FC<AdhanOverlayProps> = ({
  isOpen,
  lang,
  prayerName,
  prayerKey,
  cityName,
  audioSource,
  showDua,
  stage,
  onAdvanceToDua,
  onAdvanceToAdhkar,
  onStop,
}) => {
  const [dhikrIndex, setDhikrIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(ADHKAR_TOTAL_SECONDS);
  const [manualBrowsing, setManualBrowsing] = useState(false);

  const onStopRef = useRef(onStop);
  onStopRef.current = onStop;

  useEffect(() => {
    if (!isOpen || stage !== 'adhkar') {
      setDhikrIndex(0);
      setRemainingSeconds(ADHKAR_TOTAL_SECONDS);
      setManualBrowsing(false);
      return;
    }

    setDhikrIndex(0);
    setRemainingSeconds(ADHKAR_TOTAL_SECONDS);
    setManualBrowsing(false);
  }, [isOpen, stage]);

  useEffect(() => {
    if (!isOpen || stage !== 'adhkar') return;

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isOpen, stage]);

  useEffect(() => {
    if (!isOpen || stage !== 'adhkar') return;

    if (remainingSeconds <= 0) {
      onStopRef.current();
      return;
    }

    if (!manualBrowsing) {
      const elapsed = ADHKAR_TOTAL_SECONDS - remainingSeconds;
      const autoIdx = Math.min(
        POST_PRAYER_ADHKAR.length - 1,
        Math.floor(elapsed / ADHKAR_STEP_SECONDS)
      );
      setDhikrIndex(autoIdx);
    }
  }, [isOpen, stage, remainingSeconds, manualBrowsing]);

  if (!isOpen) return null;

  const pack = TRANSLATIONS[lang];
  const t = pack.adhanOverlay;
  const homeT = pack.home;
  const isRtl = lang === 'ar';
  const isSunrise = prayerKey === 'sunrise';
  const isDuaStage = stage === 'dua';
  const isAdhkarStage = stage === 'adhkar';
  const showDuaBox = !isSunrise && !isAdhkarStage && (showDua || isDuaStage);

  const totalAdhkar = POST_PRAYER_ADHKAR.length;
  const safeDhikrIdx = ((dhikrIndex % totalAdhkar) + totalAdhkar) % totalAdhkar;
  const activeDhikr = POST_PRAYER_ADHKAR[safeDhikrIdx];
  const progressPercent = Math.max(
    0,
    Math.min(100, (remainingSeconds / ADHKAR_TOTAL_SECONDS) * 100)
  );

  const handleManualStep = (nextIdx: number) => {
    setManualBrowsing(true);
    setDhikrIndex(((nextIdx % totalAdhkar) + totalAdhkar) % totalAdhkar);
    setRemainingSeconds((prev) => Math.max(prev, 25));
  };

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#041814]/94 backdrop-blur-lg p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isAdhkarStage ? t.adhkarTitle : isDuaStage ? t.duaTitle : t.adhanNow(prayerName)}
    >
      <div className="relative w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-3xl border-2 border-[#F3D478] bg-gradient-to-b from-[#0A352C] via-[#07261F] to-[#051B16] p-5 sm:p-8 text-center shadow-[0_0_80px_rgba(212,175,55,0.28)]">
        <OrnamentalCorner className="w-8 h-8 sm:w-9 sm:h-9 absolute top-3 right-3 rotate-90 pointer-events-none" />
        <OrnamentalCorner className="w-8 h-8 sm:w-9 sm:h-9 absolute top-3 left-3 pointer-events-none" />
        <OrnamentalCorner className="w-8 h-8 sm:w-9 sm:h-9 absolute bottom-3 right-3 rotate-180 pointer-events-none" />
        <OrnamentalCorner className="w-8 h-8 sm:w-9 sm:h-9 absolute bottom-3 left-3 -rotate-90 pointer-events-none" />

        {isAdhkarStage ? (
          /* STAGE 3: POST-PRAYER ADHKAR & DUAS WITH AUTO-CYCLE & AUTO-RETURN HOME */
          <div className="flex flex-col items-center gap-3.5 sm:gap-4">
            <div className="inline-flex items-center gap-2 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] px-4 py-1.5 text-sm sm:text-base font-extrabold text-[#051E19] shadow-[0_0_16px_rgba(243,212,120,0.45)]">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span>{t.adhkarTitle}</span>
            </div>

            <div className="text-xs sm:text-sm text-[#D7E3DF]">
              {cityName} · {t.adhkarSubtitle(prayerName)}
            </div>

            {/* Ornate Adhkar & Duas Card */}
            <div className="relative w-full rounded-2xl border-2 border-[#F3D478]/90 bg-gradient-to-b from-[#0B3C31]/95 via-[#072921]/95 to-[#051C17]/95 px-5 py-5 sm:px-8 sm:py-7 shadow-[0_0_32px_rgba(243,212,120,0.22)] flex flex-col items-center gap-4">
              <div className="w-full flex flex-wrap items-center justify-between gap-2 border-b border-[#F3D478]/25 pb-3 text-xs sm:text-sm">
                <span className="font-bold text-[#F3D478]">{activeDhikr.title}</span>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg border border-[#F3D478]/60 bg-[#041914]/90 px-2.5 py-0.5 font-bold text-[#FFF1B8]">
                    {activeDhikr.repeatLabel}
                  </span>
                  <span className="rounded-lg border border-[#D4AF37]/40 bg-[#051F19]/80 px-2.5 py-0.5 font-semibold text-[#C8DBD5] tabular-nums">
                    {t.dhikrCounter(safeDhikrIdx + 1, totalAdhkar)}
                  </span>
                </div>
              </div>

              <p
                className="font-amiri font-bold text-xl sm:text-2xl lg:text-[1.85rem] text-[#FFF8DC] leading-[1.8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] max-w-3xl"
                dir="rtl"
              >
                {activeDhikr.text}
              </p>

              <div className="text-xs sm:text-sm font-semibold text-[#D4AF37]">
                {activeDhikr.source}
              </div>
            </div>

            {/* Auto-Return Countdown Progress */}
            <div className="w-full max-w-xl space-y-1.5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#F8E4A0]">
                <Clock className="w-3.5 h-3.5 text-[#F3D478]" />
                <span>{t.autoReturnIn(remainingSeconds)}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#041713] border border-[#D4AF37]/30 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#FFF1B8] via-[#F3D478] to-[#C89B3C] transition-all duration-1000 ease-linear"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Direct Numbered Step Selector */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {POST_PRAYER_ADHKAR.map((item, idx) => {
                const isActive = idx === safeDhikrIdx;
                return (
                  <button
                    key={item.title}
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => handleManualStep(idx)}
                    aria-label={item.title}
                    title={item.title}
                    className={`min-w-[36px] min-h-[36px] px-2.5 rounded-lg border text-xs font-extrabold tabular-nums transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] shadow-[0_0_12px_rgba(243,212,120,0.4)]'
                        : 'border-[#F3D478]/45 bg-[#051E19]/85 text-[#D7E3DF] hover:border-[#F3D478] hover:text-[#FFF1B8]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Prev / Return Home / Next Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => handleManualStep(safeDhikrIdx - 1)}
                className="min-h-[44px] min-w-[44px] px-4 rounded-xl border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center gap-1.5 text-sm font-bold cursor-pointer"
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
                onClick={() => handleManualStep(safeDhikrIdx + 1)}
                className="min-h-[44px] min-w-[44px] px-4 rounded-xl border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center gap-1.5 text-sm font-bold cursor-pointer"
                aria-label={homeT.next}
              >
                <span>{homeT.next}</span>
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ) : (
          /* STAGE 1 & STAGE 2: ADHAN -> AUTOMATIC POST-ADHAN DUA */
          <div className="flex flex-col items-center gap-4">
            <MosqueBrandEmblem className="w-[120px] h-[112px] sm:w-[138px] sm:h-[128px]" />

            <div className="text-sm sm:text-base text-[#D4AF37]">{cityName}</div>

            <h2 className="font-amiri text-3xl sm:text-5xl font-bold text-[#F8E4A0] leading-tight">
              {isSunrise ? t.sunriseNow : isDuaStage ? t.duaTitle : t.adhanNow(prayerName)}
            </h2>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-[#B7C9C3]">
              {audioSource === 'silent' && !isDuaStage ? (
                <VolumeX className="w-4 h-4 text-[#D4AF37]" />
              ) : (
                <Volume2 className={`w-4 h-4 ${isDuaStage ? 'text-[#FFF1B8] animate-pulse' : 'text-[#F3D478]'}`} />
              )}
              <span>
                {isDuaStage
                  ? audioSource === 'silent'
                    ? t.duaTitle
                    : t.playingDua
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
              {!isSunrise && !isDuaStage && (
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={onAdvanceToDua}
                  className="min-h-[48px] px-5 py-3 rounded-xl border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] font-bold text-sm sm:text-base flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{t.showDuaButton}</span>
                </button>
              )}

              {!isSunrise && (
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={onAdvanceToAdhkar}
                  className="min-h-[48px] px-5 py-3 rounded-xl border-2 border-[#F3D478] bg-[#051E19]/90 text-[#F3D478] hover:border-[#FFF1B8] font-bold text-sm sm:text-base flex items-center gap-2 transition-all cursor-pointer"
                >
                  <BookOpen className="w-5 h-5" />
                  <span>{t.showAdhkarButton}</span>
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
