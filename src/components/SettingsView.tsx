import React from 'react';
import {
  Clock,
  Globe,
  MapPin,
  Maximize2,
  Minimize2,
  Monitor,
  SlidersHorizontal,
} from 'lucide-react';
import { CALCULATION_METHOD_LABELS } from '../data/cities';
import { getCityDisplayName, TRANSLATIONS } from '../i18n/translations';
import { AppLanguage, AppSettings, CalculationMethodId, ResolvedLanguage } from '../types';

interface SettingsViewProps {
  lang: ResolvedLanguage;
  settings: AppSettings;
  isFullscreen: boolean;
  wakeLockSupported: boolean;
  wakeLockActive: boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenCityModal: () => void;
  onToggleFullscreen: () => void;
}

const METHOD_KEYS = Object.keys(CALCULATION_METHOD_LABELS) as CalculationMethodId[];

export const SettingsView: React.FC<SettingsViewProps> = ({
  lang,
  settings,
  isFullscreen,
  wakeLockSupported,
  wakeLockActive,
  onUpdateSettings,
  onOpenCityModal,
  onToggleFullscreen,
}) => {
  const pack = TRANSLATIONS[lang];
  const t = pack.settings;
  const isRtl = lang === 'ar';
  const cityLabel = getCityDisplayName(settings.city, lang);

  const languageOptions: { id: AppLanguage; label: string }[] = [
    { id: 'auto', label: t.languageAuto },
    { id: 'ar', label: t.languageAr },
    { id: 'en', label: t.languageEn },
    { id: 'fr', label: t.languageFr },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      <div className="rounded-3xl border-2 border-[#F3D478] bg-[#072720]/85 backdrop-blur-md p-5 sm:p-7 space-y-6 shadow-[0_0_20px_rgba(243,212,120,0.18)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D4AF37]/25 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#F8E4A0] flex items-center gap-2.5">
              <SlidersHorizontal className="w-6 h-6 text-[#D4AF37]" />
              <span>{t.title}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#B7C9C3] mt-1">{t.subtitle}</p>
          </div>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={onOpenCityModal}
            className="min-h-[46px] px-5 py-2.5 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] text-sm font-bold flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer self-start sm:self-auto shadow-[0_0_14px_rgba(243,212,120,0.3)]"
          >
            <MapPin className="w-4 h-4" />
            <span>{t.cityBtn(cityLabel.name)}</span>
          </button>
        </div>

        {/* Language Selector (Auto System Language + Manual Override) */}
        <div className="space-y-2.5">
          <div className="text-sm font-bold text-[#F6F2E7] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.languageHeading}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {languageOptions.map((opt) => {
              const selected = settings.language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => onUpdateSettings({ language: opt.id })}
                  className={`min-h-[46px] rounded-xl border-2 px-3 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    selected
                      ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.28)]'
                      : 'border-[#F3D478]/75 bg-[#051E19]/75 text-[#B7C9C3] hover:border-[#FFF1B8]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Calculation Methods */}
        <div className="space-y-3 pt-2 border-t border-[#D4AF37]/15">
          <div className="text-sm font-bold text-[#F6F2E7]">{t.methodHeading}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {METHOD_KEYS.map((methodKey) => {
              const info = pack.methods[methodKey];
              const selected = settings.calculationMethod === methodKey;
              return (
                <button
                  key={methodKey}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => onUpdateSettings({ calculationMethod: methodKey })}
                  className={`min-h-[60px] rounded-2xl border-2 px-4 py-3 transition-all cursor-pointer ${
                    isRtl ? 'text-right' : 'text-left'
                  } ${
                    selected
                      ? 'border-[#FFF1B8] bg-gradient-to-l from-[#D4AF37]/25 to-[#0B392F] text-[#F8E4A0] shadow-[0_0_14px_rgba(243,212,120,0.28)]'
                      : 'border-[#F3D478]/75 bg-[#051E19]/75 text-[#F6F2E7] hover:border-[#FFF1B8]'
                  }`}
                >
                  <div className="font-bold text-sm">{info.name}</div>
                  <div className="text-xs text-[#A8C0B8] mt-0.5">{info.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Madhab & Time Format */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#D4AF37]/15">
          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-4 space-y-2.5">
            <div className="text-sm font-bold text-[#F6F2E7]">{t.madhabHeading}</div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ madhab: 'shafi' })}
                className={`min-h-[44px] rounded-xl border-2 px-2 text-xs font-bold transition-colors cursor-pointer ${
                  settings.madhab === 'shafi'
                    ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#F3D478]/70 bg-[#082922] text-[#A8C0B8] hover:border-[#F3D478]'
                }`}
              >
                {t.shafiLabel}
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ madhab: 'maliki' })}
                className={`min-h-[44px] rounded-xl border-2 px-2 text-xs font-bold transition-colors cursor-pointer ${
                  settings.madhab === 'maliki'
                    ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#F3D478]/70 bg-[#082922] text-[#A8C0B8] hover:border-[#F3D478]'
                }`}
              >
                {t.malikiLabel}
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ madhab: 'hanafi' })}
                className={`min-h-[44px] rounded-xl border-2 px-2 text-xs font-bold transition-colors cursor-pointer ${
                  settings.madhab === 'hanafi'
                    ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#F3D478]/70 bg-[#082922] text-[#A8C0B8] hover:border-[#F3D478]'
                }`}
              >
                {t.hanafiLabel}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-4 space-y-2.5">
            <div className="text-sm font-bold text-[#F6F2E7] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
              <span>{t.clockHeading}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ use24Hour: true })}
                className={`min-h-[44px] rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  settings.use24Hour
                    ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#F3D478]/70 bg-[#082922] text-[#A8C0B8] hover:border-[#F3D478]'
                }`}
              >
                {t.format24}
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ use24Hour: false })}
                className={`min-h-[44px] rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  !settings.use24Hour
                    ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#F3D478]/70 bg-[#082922] text-[#A8C0B8] hover:border-[#F3D478]'
                }`}
              >
                {t.format12}
              </button>
            </div>
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => onUpdateSettings({ showSeconds: !settings.showSeconds })}
              className="w-full min-h-[42px] rounded-xl border-2 border-[#F3D478]/85 bg-[#082922] text-xs sm:text-sm text-[#F6F2E7] hover:border-[#FFF1B8] transition-colors cursor-pointer"
            >
              {settings.showSeconds ? t.secondsOn : t.secondsOff}
            </button>
          </div>

          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-4 space-y-2.5">
            <div className="text-sm font-bold text-[#F6F2E7]">{t.hijriHeading}</div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() =>
                  onUpdateSettings({ hijriOffset: Math.max(-2, settings.hijriOffset - 1) })
                }
                className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#F3D478] bg-[#092E26] text-lg font-bold text-[#F3D478] hover:border-[#FFF1B8] cursor-pointer"
                aria-label="Decrease Hijri day"
              >
                -
              </button>
              <span className="text-base font-bold text-[#F6F2E7] tabular-nums">
                {settings.hijriOffset === 0 ? t.hijriAuto : t.hijriDays(settings.hijriOffset)}
              </span>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() =>
                  onUpdateSettings({ hijriOffset: Math.min(2, settings.hijriOffset + 1) })
                }
                className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#F3D478] bg-[#092E26] text-lg font-bold text-[#F3D478] hover:border-[#FFF1B8] cursor-pointer"
                aria-label="Increase Hijri day"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Screensaver & TV Display Controls */}
      <div className="rounded-3xl border-2 border-[#F3D478] bg-[#072720]/85 backdrop-blur-md p-5 sm:p-7 space-y-4 shadow-[0_0_20px_rgba(243,212,120,0.18)]">
        <div className="flex items-center gap-2.5 border-b border-[#D4AF37]/15 pb-3">
          <Monitor className="w-5 h-5 text-[#D4AF37]" />
          <h3 className="text-lg font-bold text-[#F6F2E7]">{t.screensaverHeading}</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            data-tv-focusable="true"
            onClick={onToggleFullscreen}
            className="min-h-[56px] rounded-2xl border-2 border-[#F3D478] bg-[#051E19]/80 px-4 py-3 flex items-center justify-between text-sm font-bold text-[#F6F2E7] hover:border-[#FFF1B8] transition-colors cursor-pointer"
          >
            <span>{isFullscreen ? t.exitFullscreen : t.enterFullscreen}</span>
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5 text-[#F3D478]" />
            ) : (
              <Maximize2 className="w-5 h-5 text-[#F3D478]" />
            )}
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() =>
              onUpdateSettings({
                quranAutoPlayOnScreensaver: !settings.quranAutoPlayOnScreensaver,
              })
            }
            className={`min-h-[56px] rounded-2xl border-2 px-4 py-3 transition-colors cursor-pointer ${
              isRtl ? 'text-right' : 'text-left'
            } ${
              settings.quranAutoPlayOnScreensaver
                ? 'border-[#FFF1B8] bg-[#D4AF37]/20 text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.25)]'
                : 'border-[#F3D478]/75 bg-[#051E19]/80 text-[#A8C0B8] hover:border-[#FFF1B8]'
            }`}
          >
            <div className="font-bold text-sm">
              {settings.quranAutoPlayOnScreensaver ? t.quranAutoPlayOn : t.quranAutoPlayOff}
            </div>
            <div className="text-xs opacity-85 mt-0.5">{t.quranAutoPlayHint}</div>
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => onUpdateSettings({ keepScreenAwake: !settings.keepScreenAwake })}
            className={`min-h-[56px] rounded-2xl border-2 px-4 py-3 transition-colors cursor-pointer ${
              isRtl ? 'text-right' : 'text-left'
            } ${
              settings.keepScreenAwake
                ? 'border-[#FFF1B8] bg-[#D4AF37]/20 text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.25)]'
                : 'border-[#F3D478]/75 bg-[#051E19]/80 text-[#A8C0B8] hover:border-[#FFF1B8]'
            }`}
          >
            <div className="font-bold text-sm">
              {settings.keepScreenAwake ? t.wakeLockOn : t.wakeLockOff}
            </div>
            <div className="text-xs opacity-85 mt-0.5">
              {wakeLockSupported
                ? wakeLockActive
                  ? t.wakeLockActiveHint
                  : t.wakeLockPendingHint
                : t.wakeLockUnsupportedHint}
            </div>
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => onUpdateSettings({ oledShift: !settings.oledShift })}
            className={`min-h-[56px] rounded-2xl border-2 px-4 py-3 transition-colors cursor-pointer ${
              isRtl ? 'text-right' : 'text-left'
            } ${
              settings.oledShift
                ? 'border-[#FFF1B8] bg-[#D4AF37]/20 text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.25)]'
                : 'border-[#F3D478]/75 bg-[#051E19]/80 text-[#A8C0B8] hover:border-[#FFF1B8]'
            }`}
          >
            <div className="font-bold text-sm">
              {settings.oledShift ? t.oledOn : t.oledOff}
            </div>
            <div className="text-xs opacity-85 mt-0.5">{t.oledHint}</div>
          </button>
        </div>
      </div>
    </div>
  );
};
