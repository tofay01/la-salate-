import React from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { ADHAN_DUA } from '../data/islamicContent';
import { PrayerKey } from '../types';
import { MosqueBrandEmblem, OrnamentalCorner } from './IslamicArtwork';

interface AdhanOverlayProps {
  isOpen: boolean;
  prayerNameAr: string;
  prayerKey: PrayerKey;
  cityNameAr: string;
  audioSource: 'custom' | 'chime' | 'silent';
  showDua: boolean;
  onStop: () => void;
}

export const AdhanOverlay: React.FC<AdhanOverlayProps> = ({
  isOpen,
  prayerNameAr,
  prayerKey,
  cityNameAr,
  audioSource,
  showDua,
  onStop,
}) => {
  if (!isOpen) return null;

  const isSunrise = prayerKey === 'sunrise';

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#041814]/92 backdrop-blur-lg p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="تنبيه وقت الصلاة"
    >
      <div className="relative w-full max-w-3xl rounded-3xl border border-[#F3D478]/50 bg-gradient-to-b from-[#0A352C] via-[#07261F] to-[#051B16] p-6 sm:p-10 text-center shadow-[0_0_80px_rgba(212,175,55,0.22)]">
        <OrnamentalCorner className="w-9 h-9 absolute top-3 right-3 rotate-90" />
        <OrnamentalCorner className="w-9 h-9 absolute top-3 left-3" />
        <OrnamentalCorner className="w-9 h-9 absolute bottom-3 right-3 rotate-180" />
        <OrnamentalCorner className="w-9 h-9 absolute bottom-3 left-3 -rotate-90" />

        <div className="flex flex-col items-center gap-4">
          <MosqueBrandEmblem className="w-14 h-14" />

          <div className="text-sm sm:text-base text-[#D4AF37]">
            {cityNameAr}
          </div>

          <h2 className="font-amiri text-3xl sm:text-5xl font-bold text-[#F8E4A0] leading-tight">
            {isSunrise ? 'حان الآن موعد الشروق' : `حان الآن موعد أذان ${prayerNameAr}`}
          </h2>

          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#B7C9C3]">
            {audioSource === 'silent' ? (
              <VolumeX className="w-4 h-4 text-[#D4AF37]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#F3D478]" />
            )}
            <span>
              {audioSource === 'custom'
                ? 'جاري تشغيل ملف الأذان المضاف من جهازك'
                : audioSource === 'chime'
                ? 'جاري تشغيل نغمة التنبيه الافتراضية'
                : 'التنبيه الصوتي مكتوم'}
            </span>
          </div>

          {showDua && (
            <div className="mt-2 w-full rounded-2xl border border-[#D4AF37]/30 bg-[#051C17]/80 p-5 sm:p-6">
              <div className="text-xs sm:text-sm font-bold text-[#F3D478] mb-2">
                {ADHAN_DUA.title}
              </div>
              <p className="font-amiri text-xl sm:text-2xl leading-loose text-[#F6F2E7]">
                {ADHAN_DUA.mainDua}
              </p>
              <div className="mt-2 text-xs text-[#A8C0B8]">{ADHAN_DUA.source}</div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-tv-focusable="true"
              autoFocus
              onClick={onStop}
              className="min-h-[48px] px-7 py-3 rounded-xl bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] font-bold text-base flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
              <span>إيقاف الأذان والعودة للشاشة</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
