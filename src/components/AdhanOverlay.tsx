import React from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { ADHAN_DUA } from '../data/islamicContent';
import { TRANSLATIONS } from '../i18n/translations';
import { PrayerKey, ResolvedLanguage } from '../types';
import { MosqueBrandEmblem, OrnamentalCorner } from './IslamicArtwork';

interface AdhanOverlayProps {
  isOpen: boolean;
  lang: ResolvedLanguage;
  prayerName: string;
  prayerKey: PrayerKey;
  cityName: string;
  audioSource: 'custom' | 'builtin-fajr' | 'builtin-regular' | 'chime' | 'silent';
  showDua: boolean;
  isDuaStage?: boolean;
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
  isDuaStage = false,
  onStop,
}) => {
  if (!isOpen) return null;

  const pack = TRANSLATIONS[lang];
  const t = pack.adhanOverlay;
  const isSunrise = prayerKey === 'sunrise';
  const showDuaBox = !isSunrise && (showDua || isDuaStage);

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#041814]/92 backdrop-blur-lg p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={t.adhanNow(prayerName)}
    >
      <div className="relative w-full max-w-3xl rounded-3xl border-2 border-[#F3D478] bg-gradient-to-b from-[#0A352C] via-[#07261F] to-[#051B16] p-6 sm:p-10 text-center shadow-[0_0_80px_rgba(212,175,55,0.28)]">
        <OrnamentalCorner className="w-9 h-9 absolute top-3 right-3 rotate-90" />
        <OrnamentalCorner className="w-9 h-9 absolute top-3 left-3" />
        <OrnamentalCorner className="w-9 h-9 absolute bottom-3 right-3 rotate-180" />
        <OrnamentalCorner className="w-9 h-9 absolute bottom-3 left-3 -rotate-90" />

        <div className="flex flex-col items-center gap-4">
          <MosqueBrandEmblem className="w-24 h-22" />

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
      </div>
    </div>
  );
};
