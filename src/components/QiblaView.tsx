import React, { useEffect, useState } from 'react';
import { Compass, MapPin, Navigation, RotateCcw } from 'lucide-react';
import { CityOption } from '../types';

interface QiblaViewProps {
  city: CityOption;
  qiblaBearing: number;
  distanceToKaabaKm: number;
  onOpenCityModal: () => void;
}

export const QiblaView: React.FC<QiblaViewProps> = ({
  city,
  qiblaBearing,
  distanceToKaabaKm,
  onOpenCityModal,
}) => {
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [sensorActive, setSensorActive] = useState(false);
  const [sensorMessage, setSensorMessage] = useState<string | null>(null);
  const [manualHeading, setManualHeading] = useState<number>(0);

  useEffect(() => {
    if (!sensorActive) return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const ev = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof ev.webkitCompassHeading === 'number') {
        setDeviceHeading(ev.webkitCompassHeading);
      } else if (typeof event.alpha === 'number') {
        setDeviceHeading((360 - event.alpha) % 360);
      }
    };

    window.addEventListener('deviceorientationabsolute' as keyof WindowEventMap, handleOrientation as EventListener);
    window.addEventListener('deviceorientation', handleOrientation);

    return () => {
      window.removeEventListener('deviceorientationabsolute' as keyof WindowEventMap, handleOrientation as EventListener);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [sensorActive]);

  const handleEnableCompassSensor = async () => {
    setSensorMessage(null);
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    try {
      if (DevOrient && typeof DevOrient.requestPermission === 'function') {
        const res = await DevOrient.requestPermission();
        if (res !== 'granted') {
          setSensorMessage('لم يتم منح إذن البوصلة. يمكنك استخدام المؤشر الثابت بالنسبة للشمال.');
          return;
        }
      }
      setSensorActive(true);
      if (!('DeviceOrientationEvent' in window)) {
        setSensorMessage('هذا الجهاز (مثل شاشة التلفاز) لا يحتوي على حساس بوصلة مغناطيسي؛ استخدم زاوية الشمال الجغرافي.');
      }
    } catch {
      setSensorMessage('تعذر تشغيل حساس البوصلة على هذا المتصفح.');
    }
  };

  const activeHeading = sensorActive && deviceHeading !== null ? deviceHeading : manualHeading;
  const dialRotation = -activeHeading;
  const qiblaRelativeAngle = ((qiblaBearing - activeHeading) % 360 + 360) % 360;
  const isAligned = qiblaRelativeAngle <= 5 || qiblaRelativeAngle >= 355;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#072720]/85 backdrop-blur-md p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D4AF37]/15 pb-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#F8E4A0] flex items-center gap-2.5">
              <Compass className="w-6 h-6 text-[#D4AF37]" />
              <span>اتجاه القبلة الشريفة</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#B7C9C3] mt-1">
              حساب فلكي دقيق من موقعك إلى الكعبة المشرفة
            </p>
          </div>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={onOpenCityModal}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4AF37]/35 bg-[#0A342B] text-[#F6F2E7] text-sm flex items-center gap-2 hover:border-[#F3D478] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <MapPin className="w-4 h-4 text-[#F3D478]" />
            <span>{city.nameAr}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 tv:grid-cols-12 gap-6 items-center">
          {/* Compass Dial */}
          <div className="tv:col-span-6 flex flex-col items-center justify-center">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 xl:w-80 xl:h-80 flex items-center justify-center">
              {/* Outer Gold Ring */}
              <div
                className={`absolute inset-0 rounded-full border-2 transition-colors ${
                  isAligned
                    ? 'border-[#F3D478] shadow-[0_0_45px_rgba(243,212,120,0.4)]'
                    : 'border-[#D4AF37]/40 shadow-[0_0_30px_rgba(0,0,0,0.45)]'
                } bg-radial from-[#0D3D33] via-[#06221C] to-[#041612]`}
              />

              {/* Rotating Dial */}
              <svg
                viewBox="0 0 300 300"
                className="w-full h-full transition-transform duration-200 ease-out"
                style={{ transform: `rotate(${dialRotation}deg)` }}
                aria-label="بوصلة القبلة"
              >
                {/* Degree Ticks */}
                {Array.from({ length: 72 }).map((_, idx) => {
                  const angle = idx * 5;
                  const isMajor = angle % 30 === 0;
                  return (
                    <line
                      key={angle}
                      x1="150"
                      y1={isMajor ? 14 : 19}
                      x2="150"
                      y2={isMajor ? 28 : 25}
                      stroke={isMajor ? '#F3D478' : '#D4AF37'}
                      strokeOpacity={isMajor ? 0.85 : 0.35}
                      strokeWidth={isMajor ? 2 : 1}
                      transform={`rotate(${angle} 150 150)`}
                    />
                  );
                })}

                {/* Cardinal Labels */}
                <text x="150" y="46" textAnchor="middle" fill="#F3D478" fontSize="15" fontWeight="700">
                  شمال
                </text>
                <text x="255" y="155" textAnchor="middle" fill="#B7C9C3" fontSize="13">
                  شرق
                </text>
                <text x="150" y="266" textAnchor="middle" fill="#B7C9C3" fontSize="13">
                  جنوب
                </text>
                <text x="45" y="155" textAnchor="middle" fill="#B7C9C3" fontSize="13">
                  غرب
                </text>

                {/* Inner Ornamental Circle */}
                <circle
                  cx="150"
                  cy="150"
                  r="86"
                  fill="none"
                  stroke="#D4AF37"
                  strokeOpacity="0.25"
                  strokeDasharray="4 4"
                />

                {/* Qibla Needle pointing to qiblaBearing */}
                <g transform={`rotate(${qiblaBearing} 150 150)`}>
                  <path
                    d="M150 38 L161 142 L150 130 L139 142 Z"
                    fill="#F3D478"
                  />
                  <path
                    d="M150 232 L157 148 L150 156 L143 148 Z"
                    fill="#39665B"
                  />
                  {/* Kaaba Symbol at tip */}
                  <rect x="142" y="20" width="16" height="16" rx="2" fill="#111111" stroke="#F3D478" strokeWidth="1.5" />
                  <line x1="142" y1="25" x2="158" y2="25" stroke="#F3D478" strokeWidth="1.5" />
                </g>

                <circle cx="150" cy="150" r="10" fill="#F3D478" stroke="#051E19" strokeWidth="3" />
              </svg>

              {/* Top Device Reference Marker */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[12px] border-l-transparent border-r-transparent border-t-[#F3D478]" />
            </div>

            {isAligned && (
              <div className="mt-4 text-sm font-bold text-[#F3D478]">
                أنت الآن باتجاه القبلة تماماً
              </div>
            )}
          </div>

          {/* Metrics & Controls */}
          <div className="tv:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#051E19]/75 p-4">
                <div className="text-xs text-[#A8C0B8]">زاوية القبلة من الشمال</div>
                <div className="text-2xl sm:text-3xl font-bold text-[#F8E4A0] tabular-nums mt-1" dir="ltr">
                  {qiblaBearing}°
                </div>
              </div>
              <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#051E19]/75 p-4">
                <div className="text-xs text-[#A8C0B8]">المسافة إلى الكعبة</div>
                <div className="text-2xl sm:text-3xl font-bold text-[#F6F2E7] tabular-nums mt-1">
                  {distanceToKaabaKm.toLocaleString('en-US')} <span className="text-sm font-normal text-[#A8C0B8]">كم</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#051E19]/65 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#F6F2E7]">بوصلة الهاتف (مستشعر الحركة)</span>
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={sensorActive ? () => setSensorActive(false) : handleEnableCompassSensor}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                    sensorActive
                      ? 'bg-[#F3D478] text-[#051E19]'
                      : 'border border-[#D4AF37]/40 bg-[#0B392F] text-[#F3D478] hover:border-[#F3D478]'
                  }`}
                >
                  <Navigation className="w-4 h-4" />
                  <span>{sensorActive ? 'إيقاف البوصلة الحية' : 'تفعيل بوصلة الجهاز'}</span>
                </button>
              </div>

              {sensorMessage && (
                <p className="text-xs text-amber-200">{sensorMessage}</p>
              )}

              {!sensorActive && (
                <div className="pt-2 border-t border-[#D4AF37]/10 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#B7C9C3]">
                    <span>محاكاة اتجاه الشمال يدوياً (لشاشات التلفاز):</span>
                    <button
                      type="button"
                      data-tv-focusable="true"
                      onClick={() => setManualHeading(0)}
                      className="text-[#F3D478] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>إعادة للشمال (0°)</span>
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={359}
                    value={manualHeading}
                    onChange={(e) => setManualHeading(Number(e.target.value))}
                    className="w-full accent-[#D4AF37] cursor-pointer"
                    aria-label="تدوير البوصلة يدوياً"
                  />
                </div>
              )}
            </div>

            <div className="text-xs text-[#A8C0B8] leading-relaxed">
              إحداثيات المدينة المختارة:{' '}
              <span className="tabular-nums text-[#F6F2E7]" dir="ltr">
                {city.latitude.toFixed(4)}°, {city.longitude.toFixed(4)}°
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
