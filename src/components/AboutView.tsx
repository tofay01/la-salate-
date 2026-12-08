import React from 'react';
import { Heart, Info, Keyboard, Smartphone, Tv } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { ResolvedLanguage } from '../types';
import { MosqueBrandEmblem } from './IslamicArtwork';

export const AboutView: React.FC<{ lang: ResolvedLanguage }> = ({ lang }) => {
  const t = TRANSLATIONS[lang].about;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      <div className="rounded-3xl border-2 border-[#F3D478] bg-[#072720]/85 backdrop-blur-md p-6 sm:p-8 space-y-6 shadow-[0_0_20px_rgba(243,212,120,0.18)]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-[#D4AF37]/25 pb-5">
          <MosqueBrandEmblem className="w-[108px] h-[100px] sm:w-[124px] sm:h-[116px] shrink-0" />
          <div>
            <h2 className="text-2xl font-bold text-[#F8E4A0]">{t.title}</h2>
            <p className="text-sm text-[#B7C9C3] mt-1">{t.subtitle}</p>
          </div>
        </div>

        {/* Developer & Sadaqah Jariyah Dedication */}
        <div className="rounded-2xl border-2 border-[#F3D478] bg-gradient-to-b from-[#0C3C31]/95 to-[#06221C]/95 p-5 sm:p-6 text-center space-y-2.5 shadow-[0_0_18px_rgba(243,212,120,0.2)]">
          <div className="inline-flex items-center justify-center gap-2 text-sm sm:text-base font-bold text-[#F3D478]">
            <Heart className="w-4 h-4 text-[#F8E4A0] fill-[#F8E4A0]/30 shrink-0" />
            <span>{t.developerLabel}</span>
            <span className="text-[#FFF3C4] tracking-wide" dir="ltr">
              {t.developerName}
            </span>
          </div>
          <p className="font-amiri text-xl sm:text-2xl text-[#F8E4A0] leading-relaxed" dir="rtl">
            قمت ببناء هذا التطبيق اهداءا الى روح امي وأبي رحمهما الله صدقة جارية
          </p>
          {lang !== 'ar' && (
            <p className="text-xs sm:text-sm text-[#D7E3DF] max-w-2xl mx-auto">
              {t.dedicationText}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/75 p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#F3D478] font-bold">
              <Tv className="w-5 h-5" />
              <span>{t.tvTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#B7C9C3] leading-relaxed">{t.tvDesc}</p>
          </div>

          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/75 p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#F3D478] font-bold">
              <Smartphone className="w-5 h-5" />
              <span>{t.mobileTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#B7C9C3] leading-relaxed">{t.mobileDesc}</p>
          </div>

          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/75 p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#F3D478] font-bold">
              <Info className="w-5 h-5" />
              <span>{t.privacyTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#B7C9C3] leading-relaxed">{t.privacyDesc}</p>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F8E4A0]">
            <Keyboard className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.remoteTitle}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm text-[#B7C9C3]">
            <div>
              <span className="font-bold text-[#F3D478]">{t.remoteArrows}</span> {t.remoteArrowsDesc}
            </div>
            <div>
              <span className="font-bold text-[#F3D478]">{t.remoteOk}</span> {t.remoteOkDesc}
            </div>
            <div>
              <span className="font-bold text-[#F3D478]">{t.remoteBack}</span> {t.remoteBackDesc}
            </div>
            <div>
              <span className="font-bold text-[#F3D478]">{t.remoteFs}</span> {t.remoteFsDesc}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
