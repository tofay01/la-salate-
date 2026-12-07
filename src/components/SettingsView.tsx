import React from 'react';
import {
  Clock,
  MapPin,
  Maximize2,
  Minimize2,
  Monitor,
  SlidersHorizontal,
} from 'lucide-react';
import { CALCULATION_METHOD_LABELS } from '../data/cities';
import { AppSettings, CalculationMethodId } from '../types';

interface SettingsViewProps {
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
  settings,
  isFullscreen,
  wakeLockSupported,
  wakeLockActive,
  onUpdateSettings,
  onOpenCityModal,
  onToggleFullscreen,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      {/* Location & Calculation Method */}
      <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#072720]/85 backdrop-blur-md p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D4AF37]/15 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#F8E4A0] flex items-center gap-2.5">
              <SlidersHorizontal className="w-6 h-6 text-[#D4AF37]" />
              <span>إعدادات المواقيت وشاشة التوقف</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#B7C9C3] mt-1">
              ضبط طريقة الحساب الفلكي، التنسيق الزمني، وخيارات العرض على الهاتف والتلفاز
            </p>
          </div>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={onOpenCityModal}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] text-sm font-bold flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer self-start sm:self-auto"
          >
            <MapPin className="w-4 h-4" />
            <span>المدينة: {settings.city.nameAr}</span>
          </button>
        </div>

        {/* Calculation Methods */}
        <div className="space-y-3">
          <div className="text-sm font-bold text-[#F6F2E7]">طريقة حساب مواقيت الصلاة</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {METHOD_KEYS.map((methodKey) => {
              const info = CALCULATION_METHOD_LABELS[methodKey];
              const selected = settings.calculationMethod === methodKey;
              return (
                <button
                  key={methodKey}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => onUpdateSettings({ calculationMethod: methodKey })}
                  className={`min-h-[60px] text-right rounded-2xl border px-4 py-3 transition-all cursor-pointer ${
                    selected
                      ? 'border-[#F3D478] bg-gradient-to-l from-[#D4AF37]/25 to-[#0B392F] text-[#F8E4A0]'
                      : 'border-[#D4AF37]/20 bg-[#051E19]/75 text-[#F6F2E7] hover:border-[#D4AF37]/50'
                  }`}
                >
                  <div className="font-bold text-sm">{info.nameAr}</div>
                  <div className="text-xs text-[#A8C0B8] mt-0.5">{info.descriptionAr}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Madhab & Time Format */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#D4AF37]/15">
          {/* Asr Madhab */}
          <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#051E19]/70 p-4 space-y-2.5">
            <div className="text-sm font-bold text-[#F6F2E7]">مذهب حساب صلاة العصر</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ madhab: 'shafi' })}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  settings.madhab === 'shafi'
                    ? 'border-[#F3D478] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#D4AF37]/20 bg-[#082922] text-[#A8C0B8]'
                }`}
              >
                الجمهور (الشافعي)
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ madhab: 'hanafi' })}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  settings.madhab === 'hanafi'
                    ? 'border-[#F3D478] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#D4AF37]/20 bg-[#082922] text-[#A8C0B8]'
                }`}
              >
                المذهب الحنفي
              </button>
            </div>
          </div>

          {/* 12h / 24h & Seconds */}
          <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#051E19]/70 p-4 space-y-2.5">
            <div className="text-sm font-bold text-[#F6F2E7] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
              <span>تنسيق الساعة</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ use24Hour: true })}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  settings.use24Hour
                    ? 'border-[#F3D478] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#D4AF37]/20 bg-[#082922] text-[#A8C0B8]'
                }`}
              >
                24 ساعة
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => onUpdateSettings({ use24Hour: false })}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  !settings.use24Hour
                    ? 'border-[#F3D478] bg-[#D4AF37]/25 text-[#F8E4A0]'
                    : 'border-[#D4AF37]/20 bg-[#082922] text-[#A8C0B8]'
                }`}
              >
                12 ساعة (ص/م)
              </button>
            </div>
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => onUpdateSettings({ showSeconds: !settings.showSeconds })}
              className="w-full min-h-[42px] rounded-xl border border-[#D4AF37]/20 bg-[#082922] text-xs sm:text-sm text-[#F6F2E7] hover:border-[#F3D478]/60 transition-colors cursor-pointer"
            >
              {settings.showSeconds ? 'إظهار الثواني: مفعّل' : 'إظهار الثواني: مخفي'}
            </button>
          </div>

          {/* Hijri Adjustment */}
          <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#051E19]/70 p-4 space-y-2.5">
            <div className="text-sm font-bold text-[#F6F2E7]">تعديل التاريخ الهجري</div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() =>
                  onUpdateSettings({ hijriOffset: Math.max(-2, settings.hijriOffset - 1) })
                }
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#D4AF37]/30 bg-[#092E26] text-lg font-bold text-[#F3D478] hover:border-[#F3D478] cursor-pointer"
                aria-label="إنقاص يوم هجري"
              >
                -
              </button>
              <span className="text-base font-bold text-[#F6F2E7] tabular-nums">
                {settings.hijriOffset === 0
                  ? 'تلقائي (0)'
                  : settings.hijriOffset > 0
                  ? `+${settings.hijriOffset} يوم`
                  : `${settings.hijriOffset} يوم`}
              </span>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() =>
                  onUpdateSettings({ hijriOffset: Math.min(2, settings.hijriOffset + 1) })
                }
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#D4AF37]/30 bg-[#092E26] text-lg font-bold text-[#F3D478] hover:border-[#F3D478] cursor-pointer"
                aria-label="زيادة يوم هجري"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Screensaver & TV Display Controls */}
      <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#072720]/85 backdrop-blur-md p-5 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#D4AF37]/15 pb-3">
          <Monitor className="w-5 h-5 text-[#D4AF37]" />
          <h3 className="text-lg font-bold text-[#F6F2E7]">خيارات شاشة التوقف و Android TV</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            data-tv-focusable="true"
            onClick={onToggleFullscreen}
            className="min-h-[56px] rounded-2xl border border-[#D4AF37]/30 bg-[#051E19]/80 px-4 py-3 flex items-center justify-between text-sm font-bold text-[#F6F2E7] hover:border-[#F3D478] transition-colors cursor-pointer"
          >
            <span>{isFullscreen ? 'إنهاء وضع ملء الشاشة' : 'تشغيل ملء الشاشة (شاشة توقف)'}</span>
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5 text-[#F3D478]" />
            ) : (
              <Maximize2 className="w-5 h-5 text-[#F3D478]" />
            )}
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => onUpdateSettings({ keepScreenAwake: !settings.keepScreenAwake })}
            className={`min-h-[56px] rounded-2xl border px-4 py-3 text-right transition-colors cursor-pointer ${
              settings.keepScreenAwake
                ? 'border-[#F3D478] bg-[#D4AF37]/20 text-[#F8E4A0]'
                : 'border-[#D4AF37]/25 bg-[#051E19]/80 text-[#A8C0B8]'
            }`}
          >
            <div className="font-bold text-sm">
              {settings.keepScreenAwake ? 'منع إغلاق الشاشة: مفعّل' : 'منع إغلاق الشاشة: متوقف'}
            </div>
            <div className="text-xs opacity-85 mt-0.5">
              {wakeLockSupported
                ? wakeLockActive
                  ? 'الشاشة ستبقى مضاءة كشاشة توقف'
                  : 'سيتم تفعيل القفل عند العودة للشاشة'
                : 'يعتمد على إعدادات المهلة في جهازك'}
            </div>
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => onUpdateSettings({ oledShift: !settings.oledShift })}
            className={`min-h-[56px] rounded-2xl border px-4 py-3 text-right transition-colors cursor-pointer ${
              settings.oledShift
                ? 'border-[#F3D478] bg-[#D4AF37]/20 text-[#F8E4A0]'
                : 'border-[#D4AF37]/25 bg-[#051E19]/80 text-[#A8C0B8]'
            }`}
          >
            <div className="font-bold text-sm">
              {settings.oledShift ? 'حماية شاشات OLED: مفعّلة' : 'حماية شاشات OLED: متوقفة'}
            </div>
            <div className="text-xs opacity-85 mt-0.5">
              إزاحة بيكسلات لطيفة لمنع احتراق شاشات التلفاز
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
