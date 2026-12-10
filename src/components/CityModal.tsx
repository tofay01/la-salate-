import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Globe,
  Loader2,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { CITIES } from '../data/cities';
import { getCityDisplayName, TRANSLATIONS } from '../i18n/translations';
import { CalculationMethodId, CityOption, NearbyMosque, ResolvedLanguage } from '../types';
import {
  fetchNearbyMosques,
  formatMosqueDistance,
  reverseGeocodeResidence,
  searchResidenceCities,
} from '../utils/locationService';

interface CityModalProps {
  isOpen: boolean;
  lang: ResolvedLanguage;
  currentCity: CityOption;
  onSelectCity: (city: CityOption, suggestedMethod?: CalculationMethodId) => void;
  onClose: () => void;
}

type ModalStep = 'city' | 'mosque';

export const CityModal: React.FC<CityModalProps> = ({
  isOpen,
  lang,
  currentCity,
  onSelectCity,
  onClose,
}) => {
  const [step, setStep] = useState<ModalStep>('city');
  const [query, setQuery] = useState('');
  const [onlineCities, setOnlineCities] = useState<CityOption[]>([]);
  const [citySearchLoading, setCitySearchLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [showCustomCoords, setShowCustomCoords] = useState(false);
  const [customLat, setCustomLat] = useState(currentCity.latitude.toString());
  const [customLng, setCustomLng] = useState(currentCity.longitude.toString());
  const [customName, setCustomName] = useState('');

  const [selectedResidence, setSelectedResidence] = useState<CityOption | null>(null);
  const [mosques, setMosques] = useState<NearbyMosque[]>([]);
  const [mosquesLoading, setMosquesLoading] = useState(false);
  const [mosquesError, setMosquesError] = useState<boolean>(false);

  const searchAbortRef = useRef<AbortController | null>(null);
  const mosqueAbortRef = useRef<AbortController | null>(null);

  const t = TRANSLATIONS[lang].cityModal;
  const isRtl = lang === 'ar';

  // Reset modal step cleanly when opened
  useEffect(() => {
    if (!isOpen) {
      searchAbortRef.current?.abort();
      mosqueAbortRef.current?.abort();
      return;
    }
    setStep('city');
    setGpsError(null);
    setMosquesError(false);
    setCustomLat(currentCity.latitude.toString());
    setCustomLng(currentCity.longitude.toString());
  }, [isOpen, currentCity.latitude, currentCity.longitude]);

  const filteredPresetCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter((c) => {
      const disp = getCityDisplayName(c, lang);
      return (
        c.nameAr.toLowerCase().includes(q) ||
        c.countryAr.toLowerCase().includes(q) ||
        disp.name.toLowerCase().includes(q) ||
        disp.country.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    });
  }, [query, lang]);

  const runOnlineCitySearch = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      searchAbortRef.current?.abort();
      if (trimmed.length < 2) {
        setOnlineCities([]);
        setCitySearchLoading(false);
        return;
      }

      const controller = new AbortController();
      searchAbortRef.current = controller;
      setCitySearchLoading(true);
      try {
        const results = await searchResidenceCities(trimmed, lang, controller.signal);
        if (!controller.signal.aborted) {
          setOnlineCities(results);
        }
      } catch {
        if (!controller.signal.aborted) {
          setOnlineCities([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCitySearchLoading(false);
        }
      }
    },
    [lang]
  );

  // Debounced worldwide city search
  useEffect(() => {
    if (!isOpen || step !== 'city') return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setOnlineCities([]);
      setCitySearchLoading(false);
      return;
    }
    const timer = window.setTimeout(() => {
      runOnlineCitySearch(trimmed);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [query, isOpen, step, runOnlineCitySearch]);

  const loadNearestMosquesForCity = useCallback(
    async (city: CityOption) => {
      mosqueAbortRef.current?.abort();
      const controller = new AbortController();
      mosqueAbortRef.current = controller;

      setMosques([]);
      setMosquesError(false);
      setMosquesLoading(true);
      try {
        const list = await fetchNearbyMosques(city.latitude, city.longitude, lang, controller.signal);
        if (!controller.signal.aborted) {
          setMosques(list);
        }
      } catch {
        if (!controller.signal.aborted) {
          setMosques([]);
          setMosquesError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setMosquesLoading(false);
        }
      }
    },
    [lang]
  );

  const handleChooseResidenceCity = useCallback(
    (city: CityOption) => {
      const cleanResidence: CityOption = {
        ...city,
        mosqueName: undefined,
        mosqueDistanceM: undefined,
      };
      setSelectedResidence(cleanResidence);
      setStep('mosque');
      loadNearestMosquesForCity(cleanResidence);
    },
    [loadNearestMosquesForCity]
  );

  const handleConfirmCityWithoutMosque = useCallback(() => {
    if (!selectedResidence) return;
    onSelectCity(selectedResidence, selectedResidence.defaultMethod);
    onClose();
  }, [selectedResidence, onSelectCity, onClose]);

  const handleConfirmMosque = useCallback(
    (mosque: NearbyMosque) => {
      if (!selectedResidence) return;
      const finalCity: CityOption = {
        ...selectedResidence,
        latitude: mosque.latitude,
        longitude: mosque.longitude,
        mosqueName: mosque.name,
        mosqueDistanceM: mosque.distanceM,
      };
      onSelectCity(finalCity, finalCity.defaultMethod);
      onClose();
    },
    [selectedResidence, onSelectCity, onClose]
  );

  if (!isOpen) return null;

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsError(t.gpsUnsupported);
      return;
    }
    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;
        try {
          const resolvedCity = await reverseGeocodeResidence(lat, lng, lang);
          setGpsLoading(false);
          handleChooseResidenceCity(resolvedCity);
        } catch {
          setGpsLoading(false);
          setGpsError(t.gpsFailed);
        }
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError(t.gpsDenied);
        } else {
          setGpsError(t.gpsFailed);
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
      setGpsError(t.invalidCoords);
      return;
    }
    handleChooseResidenceCity({
      id: `custom-${lat}-${lng}`,
      nameAr: customName.trim() || 'موقع مخصص',
      countryAr: `${lat.toFixed(3)}° , ${lng.toFixed(3)}°`,
      latitude: lat,
      longitude: lng,
      defaultMethod: currentCity.defaultMethod,
      isCustomGps: false,
    });
  };

  const selectedResidenceLabel = selectedResidence
    ? getCityDisplayName(selectedResidence, lang)
    : null;

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border-2 border-[#F3D478] bg-[#072720] shadow-[0_0_30px_rgba(243,212,120,0.22)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D4AF37]/20 bg-[#051D18]">
          <div className="flex items-center gap-3 min-w-0">
            <MapPin className="w-5 h-5 text-[#F3D478] shrink-0" />
            <h2 className="text-base sm:text-xl font-bold text-[#F6F2E7] truncate">{t.title}</h2>
          </div>
          <button
            type="button"
            data-tv-focusable="true"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#F3D478] bg-[#0A352C] text-[#F6F2E7] hover:border-[#FFF1B8] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2-Step Bar: 1. Residence City -> 2. Nearest Mosque */}
        <div className="grid grid-cols-2 gap-2 px-4 sm:px-5 py-2.5 bg-[#041914] border-b border-[#D4AF37]/15">
          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => setStep('city')}
            className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              step === 'city'
                ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#FFF4CC]'
                : 'border-[#F3D478]/40 bg-[#07261F] text-[#B7C9C3] hover:border-[#F3D478]'
            }`}
          >
            <Globe className="w-4 h-4 shrink-0 text-[#F3D478]" />
            <span className="truncate">{t.step1Label}</span>
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            disabled={!selectedResidence}
            onClick={() => {
              if (selectedResidence) setStep('mosque');
            }}
            className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              step === 'mosque'
                ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#FFF4CC]'
                : 'border-[#F3D478]/40 bg-[#07261F] text-[#B7C9C3]'
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0 text-[#F3D478]" />
            <span className="truncate">{t.step2Label}</span>
          </button>
        </div>

        {/* STEP 1: SEARCH RESIDENCE CITY */}
        {step === 'city' && (
          <>
            <div className="p-4 sm:p-5 space-y-3 border-b border-[#D4AF37]/15">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={handleDetectGps}
                  disabled={gpsLoading}
                  className="min-h-[46px] px-4 py-2 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] font-bold text-sm flex items-center justify-center gap-2 hover:brightness-105 transition-all cursor-pointer disabled:opacity-60 shrink-0"
                >
                  <Navigation className={`w-4 h-4 ${gpsLoading ? 'animate-spin' : ''}`} />
                  <span>{gpsLoading ? t.detectingGps : t.detectGps}</span>
                </button>

                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => setShowCustomCoords((v) => !v)}
                  className="min-h-[46px] px-4 py-2 rounded-xl border-2 border-[#F3D478] bg-[#0A332A] text-[#F3D478] text-sm font-medium flex items-center justify-center gap-2 hover:border-[#FFF1B8] transition-colors cursor-pointer shrink-0"
                >
                  <Compass className="w-4 h-4" />
                  <span>{t.manualCoords}</span>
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
                      data-tv-focusable="true"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder={t.cityNameOptional}
                      className="min-h-[44px] rounded-xl border border-[#D4AF37]/25 bg-[#092C24] px-3 text-sm text-[#F6F2E7] placeholder:text-[#8CA8A0] focus:outline-none focus:border-[#F3D478]"
                    />
                    <input
                      type="number"
                      step="any"
                      data-tv-focusable="true"
                      value={customLat}
                      onChange={(e) => setCustomLat(e.target.value)}
                      placeholder={t.latPlaceholder}
                      dir="ltr"
                      className="min-h-[44px] rounded-xl border border-[#D4AF37]/25 bg-[#092C24] px-3 text-sm text-[#F6F2E7] tabular-nums focus:outline-none focus:border-[#F3D478]"
                    />
                    <input
                      type="number"
                      step="any"
                      data-tv-focusable="true"
                      value={customLng}
                      onChange={(e) => setCustomLng(e.target.value)}
                      placeholder={t.lngPlaceholder}
                      dir="ltr"
                      className="min-h-[44px] rounded-xl border border-[#D4AF37]/25 bg-[#092C24] px-3 text-sm text-[#F6F2E7] tabular-nums focus:outline-none focus:border-[#F3D478]"
                    />
                  </div>
                  <button
                    type="submit"
                    data-tv-focusable="true"
                    className="min-h-[44px] px-5 rounded-xl border-2 border-[#FFF1B8] bg-[#D4AF37] text-[#051E19] font-bold text-sm hover:bg-[#F3D478] transition-colors cursor-pointer"
                  >
                    {t.applyCoords}
                  </button>
                </form>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runOnlineCitySearch(query);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search
                    className={`w-4 h-4 text-[#A9893C] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                      isRtl ? 'right-3.5' : 'left-3.5'
                    }`}
                  />
                  <input
                    type="text"
                    data-tv-focusable="true"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className={`w-full min-h-[46px] rounded-xl border-2 border-[#F3D478]/65 bg-[#051E19] text-sm sm:text-base text-[#F6F2E7] placeholder:text-[#89A39B] focus:outline-none focus:border-[#FFF1B8] ${
                      isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  data-tv-focusable="true"
                  className="min-h-[46px] px-4 rounded-xl border-2 border-[#F3D478] bg-[#0B392F] text-[#F8E4A0] text-sm font-bold hover:border-[#FFF1B8] transition-colors cursor-pointer shrink-0"
                >
                  {t.searchBtn}
                </button>
              </form>
              <p className="text-[11px] sm:text-xs text-[#9BB4AC]">{t.searchHintMin}</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Online Worldwide Search Results */}
              {query.trim().length >= 2 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#F3D478] flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{t.onlineResultsHeading}</span>
                    {citySearchLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  </div>

                  {citySearchLoading && onlineCities.length === 0 && (
                    <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#051E19]/70 px-4 py-3 text-xs sm:text-sm text-[#B7C9C3] flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-[#F3D478]" />
                      <span>{t.searchingCities}</span>
                    </div>
                  )}

                  {onlineCities.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {onlineCities.map((city) => {
                        const disp = getCityDisplayName(city, lang);
                        return (
                          <button
                            key={city.id}
                            type="button"
                            data-tv-focusable="true"
                            onClick={() => handleChooseResidenceCity(city)}
                            className={`min-h-[56px] w-full rounded-2xl border-2 border-[#F3D478]/85 bg-[#0B392F]/85 text-[#F6F2E7] hover:border-[#FFF1B8] hover:bg-[#0E463A] px-4 py-3 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                              isRtl ? 'text-right' : 'text-left'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-sm sm:text-base truncate">{disp.name}</div>
                              <div className="text-xs text-[#B7C9C3] truncate">{disp.country}</div>
                            </div>
                            <span className="text-[11px] text-[#D4AF37] tabular-nums shrink-0" dir="ltr">
                              {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Preset Cities */}
              {filteredPresetCities.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#B7C9C3]">{t.presetCitiesHeading}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredPresetCities.map((city) => {
                      const isSelected = currentCity.id === city.id;
                      const disp = getCityDisplayName(city, lang);
                      return (
                        <button
                          key={city.id}
                          type="button"
                          data-tv-focusable="true"
                          onClick={() => handleChooseResidenceCity(city)}
                          className={`min-h-[56px] w-full rounded-2xl border-2 px-4 py-3 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            isRtl ? 'text-right' : 'text-left'
                          } ${
                            isSelected
                              ? 'border-[#FFF1B8] bg-gradient-to-l from-[#D4AF37]/25 to-[#0B392F] text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.28)]'
                              : 'border-[#F3D478]/75 bg-[#0A3128]/70 text-[#F6F2E7] hover:border-[#FFF1B8] hover:bg-[#0C3B31]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-base truncate">{disp.name}</div>
                            <div className="text-xs text-[#A8C0B8] truncate">{disp.country}</div>
                          </div>
                          <span className="text-xs text-[#D4AF37] tabular-nums shrink-0" dir="ltr">
                            {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {!citySearchLoading &&
                filteredPresetCities.length === 0 &&
                onlineCities.length === 0 && (
                  <div className="text-center py-8 text-sm text-[#A8C0B8]">{t.noResults}</div>
                )}
            </div>
          </>
        )}

        {/* STEP 2: NEAREST MOSQUE TO PLACE OF RESIDENCE */}
        {step === 'mosque' && selectedResidence && selectedResidenceLabel && (
          <>
            <div className="p-4 sm:p-5 border-b border-[#D4AF37]/15 bg-[#051F1A]/85 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-[#A8C0B8]">{t.selectedResidenceLabel}</div>
                  <div className="text-base sm:text-lg font-bold text-[#F8E4A0] truncate">
                    {selectedResidenceLabel.name} — {selectedResidenceLabel.country}
                  </div>
                </div>

                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => setStep('city')}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border-2 border-[#F3D478]/80 bg-[#0A332A] text-[#F3D478] text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:border-[#FFF1B8] transition-colors cursor-pointer shrink-0"
                >
                  {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                  <span>{t.changeCityBtn}</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={handleConfirmCityWithoutMosque}
                  className="min-h-[44px] px-4 py-2 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] text-xs sm:text-sm font-bold flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t.useCityDirectBtn}</span>
                </button>

                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => loadNearestMosquesForCity(selectedResidence)}
                  disabled={mosquesLoading}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border-2 border-[#F3D478]/75 bg-[#07261F] text-[#F3D478] text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:border-[#FFF1B8] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${mosquesLoading ? 'animate-spin' : ''}`} />
                  <span>{t.retryMosquesBtn}</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
              {mosquesLoading && (
                <div className="py-10 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#E2ECE9]">
                  <Loader2 className="w-8 h-8 animate-spin text-[#F3D478]" />
                  <span>{t.loadingMosques}</span>
                </div>
              )}

              {!mosquesLoading && mosquesError && (
                <div className="rounded-2xl border border-amber-400/35 bg-amber-950/35 p-4 text-center text-xs sm:text-sm text-amber-100">
                  {t.mosquesFetchError}
                </div>
              )}

              {!mosquesLoading && !mosquesError && mosques.length === 0 && (
                <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#051E19]/70 p-4 text-center text-xs sm:text-sm text-[#B7C9C3]">
                  {t.noMosquesFound}
                </div>
              )}

              {!mosquesLoading &&
                mosques.map((mosque, idx) => {
                  const isNearest = idx === 0;
                  const distText = formatMosqueDistance(mosque.distanceM, lang);
                  return (
                    <button
                      key={mosque.id}
                      type="button"
                      data-tv-focusable="true"
                      onClick={() => handleConfirmMosque(mosque)}
                      className={`w-full min-h-[60px] rounded-2xl border-2 px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        isRtl ? 'text-right' : 'text-left'
                      } ${
                        isNearest
                          ? 'border-[#FFF1B8] bg-gradient-to-l from-[#D4AF37]/22 to-[#0B392F] text-[#FFF4CC] shadow-[0_0_16px_rgba(243,212,120,0.28)]'
                          : 'border-[#F3D478]/70 bg-[#0A3128]/75 text-[#F6F2E7] hover:border-[#FFF1B8] hover:bg-[#0C3B31]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <Building2 className="w-5 h-5 text-[#F3D478] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm sm:text-base">{mosque.name}</span>
                            {isNearest && (
                              <span className="px-2 py-0.5 rounded-md bg-[#F3D478] text-[#051E19] text-[11px] font-extrabold leading-none">
                                {t.nearestMosqueBadge}
                              </span>
                            )}
                          </div>
                          {mosque.address && (
                            <div className="text-xs text-[#A8C0B8] mt-0.5 truncate">
                              {mosque.address}
                            </div>
                          )}
                        </div>
                      </div>

                      <span
                        dir="ltr"
                        className="px-2.5 py-1 rounded-lg border border-[#F3D478]/50 bg-[#051E19]/80 text-xs font-bold text-[#F8E4A0] tabular-nums shrink-0"
                      >
                        {distText}
                      </span>
                    </button>
                  );
                })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
