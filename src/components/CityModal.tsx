import React, { useMemo, useState } from 'react';
import { Compass, MapPin, Navigation, Search, X } from 'lucide-react';
import { CITIES } from '../data/cities';
import { CalculationMethodId, CityOption } from '../types';

interface CityModalProps {
  isOpen: boolean;
  currentCity: CityOption;
  onSelectCity: (city: CityOption, suggestedMethod?: CalculationMethodId) => void;
  onClose: () => void;
}

export const CityModal: React.FC<CityModalProps> = ({
  isOpen,
  currentCity,
  onSelectCity,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [showCustomCoords, setShowCustomCoords] = useState(false);
  const [customLat, setCustomLat] = useState(currentCity.latitude.toString());
  const [customLng, setCustomLng] = useState(currentCity.longitude.toString());
  const [customName, setCustomName] = useState('');

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter(
      (c) =>
        c.nameAr.toLowerCase().includes(q) ||
        c.countryAr.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsError('المتصفح أو الجهاز لا يدعم تحديد الموقع التلقائي.');
      return;
    }
    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;

        // Find nearest known city within ~45km for nicer Arabic label, otherwise custom GPS coordinates
        let nearest: CityOption | null = null;
        let minDist = Infinity;
        for (const c of CITIES) {
          const d = Math.hypot(c.latitude - lat, c.longitude - lng);
          if (d < minDist) {
            minDist = d;
            nearest = c;
          }
        }

        if (nearest && minDist < 0.4) {
          onSelectCity({
            ...nearest,
            latitude: lat,
            longitude: lng,
            isCustomGps: true,
          }, nearest.defaultMethod);
        } else {
          onSelectCity({
            id: `gps-${lat}-${lng}`,
            nameAr: 'موقعي الحالي (GPS)',
            countryAr: `${lat.toFixed(2)}° , ${lng.toFixed(2)}°`,
            latitude: lat,
            longitude: lng,
            defaultMethod: nearest?.defaultMethod ?? 'MuslimWorldLeague',
            isCustomGps: true,
          }, nearest?.defaultMethod);
        }
        setGpsLoading(false);
        onClose();
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('تم رفض إذن الموقع. يمكنك تفعيله من إعدادات المتصفح أو اختيار المدينة يدوياً.');
        } else {
          setGpsError('تعذر الحصول على الإحداثيات حالياً. يرجى المحاولة مجدداً أو اختيار المدينة.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleApplyCustomCoords = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(customLat);
    const lng = parseFloat(customLng);
    if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setGpsError('يرجى إدخال خطوط عرض (-90 إلى 90) وطول (-180 إلى 180) صحيحة.');
      return;
    }
    onSelectCity({
      id: `custom-${lat}-${lng}`,
      nameAr: customName.trim() || 'موقع مخصص',
      countryAr: `${lat.toFixed(3)}° , ${lng.toFixed(3)}°`,
      latitude: lat,
      longitude: lng,
      defaultMethod: currentCity.defaultMethod,
      isCustomGps: true,
    });
    onClose();
  };

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="تحديد المدينة والموقع"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl border border-[#D4AF37]/40 bg-[#072720] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D4AF37]/20 bg-[#051D18]">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-[#F3D478]" />
            <h2 className="text-lg sm:text-xl font-bold text-[#F6F2E7]">تحديد المدينة والموقع</h2>
          </div>
          <button
            type="button"
            data-tv-focusable="true"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#D4AF37]/25 bg-[#0A352C] text-[#F6F2E7] hover:border-[#F3D478] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS + Search Bar */}
        <div className="p-4 sm:p-5 space-y-3 border-b border-[#D4AF37]/15">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={handleDetectGps}
              disabled={gpsLoading}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] font-bold text-sm flex items-center justify-center gap-2 hover:brightness-105 transition-all cursor-pointer disabled:opacity-60 shrink-0"
            >
              <Navigation className={`w-4 h-4 ${gpsLoading ? 'animate-spin' : ''}`} />
              <span>{gpsLoading ? 'جاري تحديد الموقع...' : 'تحديد موقعي تلقائياً (GPS)'}</span>
            </button>

            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => setShowCustomCoords((v) => !v)}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#0A332A] text-[#F3D478] text-sm font-medium flex items-center justify-center gap-2 hover:border-[#F3D478] transition-colors cursor-pointer shrink-0"
            >
              <Compass className="w-4 h-4" />
              <span>إحداثيات يدوية</span>
            </button>
          </div>

          {gpsError && (
            <div className="rounded-xl border border-amber-400/35 bg-amber-950/40 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200">
              {gpsError}
            </div>
          )}

          {showCustomCoords && (
            <form
              onSubmit={handleApplyCustomCoords}
              className="rounded-2xl border border-[#D4AF37]/25 bg-[#051F1A] p-3.5 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="اسم المدينة (اختياري)"
                  className="min-h-[44px] rounded-xl border border-[#D4AF37]/25 bg-[#092C24] px-3 text-sm text-[#F6F2E7] placeholder:text-[#8CA8A0] focus:outline-none focus:border-[#F3D478]"
                />
                <input
                  type="number"
                  step="any"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                  placeholder="خط العرض (Latitude)"
                  dir="ltr"
                  className="min-h-[44px] rounded-xl border border-[#D4AF37]/25 bg-[#092C24] px-3 text-sm text-[#F6F2E7] tabular-nums focus:outline-none focus:border-[#F3D478]"
                />
                <input
                  type="number"
                  step="any"
                  value={customLng}
                  onChange={(e) => setCustomLng(e.target.value)}
                  placeholder="خط الطول (Longitude)"
                  dir="ltr"
                  className="min-h-[44px] rounded-xl border border-[#D4AF37]/25 bg-[#092C24] px-3 text-sm text-[#F6F2E7] tabular-nums focus:outline-none focus:border-[#F3D478]"
                />
              </div>
              <button
                type="submit"
                data-tv-focusable="true"
                className="min-h-[44px] px-5 rounded-xl bg-[#D4AF37] text-[#051E19] font-bold text-sm hover:bg-[#F3D478] transition-colors cursor-pointer"
              >
                اعتماد الإحداثيات
              </button>
            </form>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-[#A9893C] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مدينة أو دولة..."
              className="w-full min-h-[46px] rounded-xl border border-[#D4AF37]/25 bg-[#051E19] pr-10 pl-4 text-sm sm:text-base text-[#F6F2E7] placeholder:text-[#89A39B] focus:outline-none focus:border-[#F3D478]"
            />
          </div>
        </div>

        {/* City Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filteredCities.map((city) => {
            const isSelected = currentCity.id === city.id;
            return (
              <button
                key={city.id}
                type="button"
                data-tv-focusable="true"
                onClick={() => {
                  onSelectCity(city, city.defaultMethod);
                  onClose();
                }}
                className={`min-h-[56px] w-full text-right rounded-2xl border px-4 py-3 flex items-center justify-between transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#F3D478] bg-gradient-to-l from-[#D4AF37]/25 to-[#0B392F] text-[#F8E4A0]'
                    : 'border-[#D4AF37]/20 bg-[#0A3128]/70 text-[#F6F2E7] hover:border-[#D4AF37]/55 hover:bg-[#0C3B31]'
                }`}
              >
                <div>
                  <div className="font-bold text-base">{city.nameAr}</div>
                  <div className="text-xs text-[#A8C0B8]">{city.countryAr}</div>
                </div>
                <span className="text-xs text-[#D4AF37] tabular-nums" dir="ltr">
                  {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                </span>
              </button>
            );
          })}
          {filteredCities.length === 0 && (
            <div className="col-span-full text-center py-8 text-sm text-[#A8C0B8]">
              لم يتم العثور على مدينة مطابقة. يمكنك استخدام زر التحديد التلقائي GPS أو الإحداثيات اليدوية.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
