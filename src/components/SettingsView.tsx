import React, { useRef } from 'react';
import {
  Clock,
  Globe,
  MapPin,
  Maximize2,
  Minimize2,
  Monitor,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Type,
} from 'lucide-react';
import { CALCULATION_METHOD_LABELS } from '../data/cities';
import { getCityDisplayName, TRANSLATIONS } from '../i18n/translations';
import {
  AppLanguage,
  AppSettings,
  CalculationMethodId,
  ResolvedLanguage,
  TickerFontId,
  TickerFontSizeId,
} from '../types';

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
  const textColorInputRef = useRef<HTMLInputElement | null>(null);
  const bgColorInputRef = useRef<HTMLInputElement | null>(null);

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
            <span>
              {t.cityBtn(
                cityLabel.mosqueName ? `${cityLabel.mosqueName} · ${cityLabel.name}` : cityLabel.name
              )}
            </span>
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

        {/* Madhab & Hijri Offset (Uniform Single-Row Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#D4AF37]/15">
          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-4 space-y-2.5">
            <div className="text-sm font-bold text-[#F6F2E7]">{t.madhabHeading}</div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ madhab: 'shafi' })}
                className={`min-h-[46px] rounded-xl border-2 px-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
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
                className={`min-h-[46px] rounded-xl border-2 px-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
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
                className={`min-h-[46px] rounded-xl border-2 px-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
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
            <div className="text-sm font-bold text-[#F6F2E7]">{t.hijriHeading}</div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() =>
                  onUpdateSettings({ hijriOffset: Math.max(-2, settings.hijriOffset - 1) })
                }
                className="min-h-[46px] min-w-[52px] rounded-xl border-2 border-[#F3D478] bg-[#092E26] text-lg font-bold text-[#F3D478] hover:border-[#FFF1B8] cursor-pointer"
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
                className="min-h-[46px] min-w-[52px] rounded-xl border-2 border-[#F3D478] bg-[#092E26] text-lg font-bold text-[#F3D478] hover:border-[#FFF1B8] cursor-pointer"
                aria-label="Increase Hijri day"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Clock Display Format (Clean 3-Button Row) */}
        <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-4 space-y-2.5">
          <div className="text-sm font-bold text-[#F6F2E7] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.clockHeading}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => onUpdateSettings({ use24Hour: true })}
              className={`min-h-[46px] rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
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
              className={`min-h-[46px] rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                !settings.use24Hour
                  ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0]'
                  : 'border-[#F3D478]/70 bg-[#082922] text-[#A8C0B8] hover:border-[#F3D478]'
              }`}
            >
              {t.format12}
            </button>
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => onUpdateSettings({ showSeconds: !settings.showSeconds })}
              className={`min-h-[46px] rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                settings.showSeconds
                  ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0]'
                  : 'border-[#F3D478]/70 bg-[#082922] text-[#F6F2E7] hover:border-[#FFF1B8]'
              }`}
            >
              {settings.showSeconds ? t.secondsOn : t.secondsOff}
            </button>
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

        {/* Auto Screensaver Idle Delay */}
        <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-[#F6F2E7] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
              <span>{t.autoScreensaverHeading}</span>
            </div>
            <span className="text-xs text-[#A8C0B8]">{t.autoScreensaverHint}</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {[0, 1, 3, 5, 10].map((mins) => {
              const selected = settings.autoScreensaverMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => onUpdateSettings({ autoScreensaverMinutes: mins })}
                  className={`min-h-[44px] rounded-xl border-2 px-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.25)]'
                      : 'border-[#F3D478]/70 bg-[#082922] text-[#A8C0B8] hover:border-[#F3D478]'
                  }`}
                >
                  {mins === 0 ? t.autoScreensaverOff : t.autoScreensaverMin(mins)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Ticker Customization: Arabic Font, Font Size, Text Color & Background */}
      <div className="rounded-3xl border-2 border-[#F3D478] bg-[#072720]/85 backdrop-blur-md p-5 sm:p-7 space-y-5 shadow-[0_0_20px_rgba(243,212,120,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/15 pb-3">
          <div className="flex items-center gap-2.5">
            <Type className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="text-lg font-bold text-[#F6F2E7]">{t.tickerStyleHeading}</h3>
          </div>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() =>
              onUpdateSettings({
                tickerFontFamily: 'Amiri',
                tickerFontSize: 'md',
                tickerTextColor: '#F6F2E7',
                tickerBgColor: '#041914',
              })
            }
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl border-2 border-[#F3D478] bg-[#051E19]/80 text-xs font-bold text-[#F3D478] hover:border-[#FFF1B8] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.tickerResetBtn}</span>
          </button>
        </div>

        {/* Live Preview Bar */}
        <div className="rounded-2xl border-2 border-[#F3D478] ticker-bar-surface px-4 py-2.5 overflow-hidden text-center shadow-inner">
          <p className="ticker-bar-text truncate" dir="rtl">
            {t.tickerPreviewSample}
          </p>
        </div>

        {/* Arabic Font Selector */}
        <div className="space-y-2.5">
          <div className="text-sm font-bold text-[#F6F2E7]">{t.tickerFontLabel}</div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {(
              [
                { id: 'Amiri', labelAr: 'النسخ الأميري', labelEn: 'Amiri', sampleCls: 'font-sample-amiri' },
                { id: 'Cairo', labelAr: 'القاهرة', labelEn: 'Cairo', sampleCls: 'font-sample-cairo' },
                { id: 'Noto Naskh Arabic', labelAr: 'نسخ نوتو', labelEn: 'Noto Naskh', sampleCls: 'font-sample-noto' },
                { id: 'Tajawal', labelAr: 'تجوّل', labelEn: 'Tajawal', sampleCls: 'font-sample-tajawal' },
                { id: 'Aref Ruqaa', labelAr: 'الرقعة', labelEn: 'Aref Ruqaa', sampleCls: 'font-sample-ruqaa' },
              ] as { id: TickerFontId; labelAr: string; labelEn: string; sampleCls: string }[]
            ).map((font) => {
              const selected = settings.tickerFontFamily === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => onUpdateSettings({ tickerFontFamily: font.id })}
                  className={`min-h-[54px] rounded-xl border-2 px-3 py-2 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                    selected
                      ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.28)]'
                      : 'border-[#F3D478]/75 bg-[#051E19]/75 text-[#F6F2E7] hover:border-[#FFF1B8]'
                  }`}
                >
                  <span className={`text-base font-bold ${font.sampleCls}`}>{font.labelAr}</span>
                  <span className="text-[11px] text-[#A8C0B8]">{font.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Font Size Selector */}
        <div className="space-y-2.5">
          <div className="text-sm font-bold text-[#F6F2E7]">{t.tickerSizeLabel}</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(
              [
                { id: 'sm', label: t.tickerSizeSm, px: '14px' },
                { id: 'md', label: t.tickerSizeMd, px: '17px' },
                { id: 'lg', label: t.tickerSizeLg, px: '20px' },
                { id: 'xl', label: t.tickerSizeXl, px: '24px' },
              ] as { id: TickerFontSizeId; label: string; px: string }[]
            ).map((sz) => {
              const selected = settings.tickerFontSize === sz.id;
              return (
                <button
                  key={sz.id}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => onUpdateSettings({ tickerFontSize: sz.id })}
                  className={`min-h-[46px] rounded-xl border-2 px-3 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    selected
                      ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.28)]'
                      : 'border-[#F3D478]/75 bg-[#051E19]/75 text-[#B7C9C3] hover:border-[#FFF1B8]'
                  }`}
                >
                  <span>{sz.label}</span>
                  <span className="text-[11px] opacity-80 tabular-nums" dir="ltr">{sz.px}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Font Color & Background Color Pickers (Stacked Cleanly for Linear TV D-Pad Navigation) */}
        <div className="space-y-3.5 pt-1">
          {/* Font Color */}
          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-4 space-y-3">
            <div className="text-sm font-bold text-[#F6F2E7] flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#D4AF37]" />
              <span>{t.tickerTextColorLabel}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {[
                { hex: '#F6F2E7', cls: 'bg-[#F6F2E7]' },
                { hex: '#F8E4A0', cls: 'bg-[#F8E4A0]' },
                { hex: '#FFFFFF', cls: 'bg-[#FFFFFF]' },
                { hex: '#A7F3D0', cls: 'bg-[#A7F3D0]' },
                { hex: '#FDE047', cls: 'bg-[#FDE047]' },
                { hex: '#BAE6FD', cls: 'bg-[#BAE6FD]' },
              ].map((sw) => {
                const selected = settings.tickerTextColor.toUpperCase() === sw.hex;
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => onUpdateSettings({ tickerTextColor: sw.hex })}
                    aria-label={sw.hex}
                    className={`w-10 h-10 rounded-full border-2 cursor-pointer transition-transform ${sw.cls} ${
                      selected
                        ? 'border-[#FFF1B8] ring-2 ring-[#F3D478] scale-110'
                        : 'border-[#F3D478]/60 hover:scale-105'
                    }`}
                  />
                );
              })}

              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => textColorInputRef.current?.click()}
                className="min-h-[42px] px-3.5 rounded-xl border-2 border-[#F3D478] bg-[#082922] text-xs sm:text-sm font-bold text-[#F8E4A0] flex items-center gap-2 cursor-pointer hover:border-[#FFF1B8]"
              >
                <span
                  className="w-5 h-5 rounded-full border border-[#F3D478]/70 shrink-0"
                  style={{ backgroundColor: settings.tickerTextColor }}
                />
                <span>{t.tickerCustomColor}</span>
              </button>
              <input
                ref={textColorInputRef}
                type="color"
                tabIndex={-1}
                value={settings.tickerTextColor}
                onChange={(e) => onUpdateSettings({ tickerTextColor: e.target.value })}
                className="sr-only"
                aria-label={t.tickerTextColorLabel}
              />
            </div>
          </div>

          {/* Background Color */}
          <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/70 p-4 space-y-3">
            <div className="text-sm font-bold text-[#F6F2E7] flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#D4AF37]" />
              <span>{t.tickerBgColorLabel}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {[
                { hex: '#041914', cls: 'bg-[#041914]' },
                { hex: '#083328', cls: 'bg-[#083328]' },
                { hex: '#0B0F0E', cls: 'bg-[#0B0F0E]' },
                { hex: '#241A08', cls: 'bg-[#241A08]' },
                { hex: '#0D1E36', cls: 'bg-[#0D1E36]' },
                { hex: '#2D0C16', cls: 'bg-[#2D0C16]' },
              ].map((sw) => {
                const selected = settings.tickerBgColor.toUpperCase() === sw.hex;
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => onUpdateSettings({ tickerBgColor: sw.hex })}
                    aria-label={sw.hex}
                    className={`w-10 h-10 rounded-full border-2 cursor-pointer transition-transform ${sw.cls} ${
                      selected
                        ? 'border-[#FFF1B8] ring-2 ring-[#F3D478] scale-110'
                        : 'border-[#F3D478]/60 hover:scale-105'
                    }`}
                  />
                );
              })}

              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => bgColorInputRef.current?.click()}
                className="min-h-[42px] px-3.5 rounded-xl border-2 border-[#F3D478] bg-[#082922] text-xs sm:text-sm font-bold text-[#F8E4A0] flex items-center gap-2 cursor-pointer hover:border-[#FFF1B8]"
              >
                <span
                  className="w-5 h-5 rounded-full border border-[#F3D478]/70 shrink-0"
                  style={{ backgroundColor: settings.tickerBgColor }}
                />
                <span>{t.tickerCustomColor}</span>
              </button>
              <input
                ref={bgColorInputRef}
                type="color"
                tabIndex={-1}
                value={settings.tickerBgColor}
                onChange={(e) => onUpdateSettings({ tickerBgColor: e.target.value })}
                className="sr-only"
                aria-label={t.tickerBgColorLabel}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
