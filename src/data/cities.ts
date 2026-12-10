import { CalculationMethodId, CityOption } from '../types';

export const CITIES: CityOption[] = [
  {
    id: 'riyadh',
    nameAr: 'الرياض',
    countryAr: 'المملكة العربية السعودية',
    latitude: 24.7136,
    longitude: 46.6753,
    defaultMethod: 'UmmAlQura',
  },
  {
    id: 'makkah',
    nameAr: 'مكة المكرمة',
    countryAr: 'المملكة العربية السعودية',
    latitude: 21.4225,
    longitude: 39.8262,
    defaultMethod: 'UmmAlQura',
  },
  {
    id: 'madinah',
    nameAr: 'المدينة المنورة',
    countryAr: 'المملكة العربية السعودية',
    latitude: 24.4672,
    longitude: 39.6112,
    defaultMethod: 'UmmAlQura',
  },
  {
    id: 'jeddah',
    nameAr: 'جدة',
    countryAr: 'المملكة العربية السعودية',
    latitude: 21.5433,
    longitude: 39.1728,
    defaultMethod: 'UmmAlQura',
  },
  {
    id: 'dammam',
    nameAr: 'الدمام',
    countryAr: 'المملكة العربية السعودية',
    latitude: 26.4207,
    longitude: 50.0888,
    defaultMethod: 'UmmAlQura',
  },
  {
    id: 'cairo',
    nameAr: 'القاهرة',
    countryAr: 'مصر',
    latitude: 30.0444,
    longitude: 31.2357,
    defaultMethod: 'Egyptian',
  },
  {
    id: 'alexandria',
    nameAr: 'الإسكندرية',
    countryAr: 'مصر',
    latitude: 31.2001,
    longitude: 29.9187,
    defaultMethod: 'Egyptian',
  },
  {
    id: 'dubai',
    nameAr: 'دبي',
    countryAr: 'الإمارات العربية المتحدة',
    latitude: 25.2048,
    longitude: 55.2708,
    defaultMethod: 'Dubai',
  },
  {
    id: 'abudhabi',
    nameAr: 'أبوظبي',
    countryAr: 'الإمارات العربية المتحدة',
    latitude: 24.4539,
    longitude: 54.3773,
    defaultMethod: 'Dubai',
  },
  {
    id: 'doha',
    nameAr: 'الدوحة',
    countryAr: 'قطر',
    latitude: 25.2854,
    longitude: 51.531,
    defaultMethod: 'Qatar',
  },
  {
    id: 'kuwait',
    nameAr: 'الكويت',
    countryAr: 'الكويت',
    latitude: 29.3759,
    longitude: 47.9774,
    defaultMethod: 'Kuwait',
  },
  {
    id: 'manama',
    nameAr: 'المنامة',
    countryAr: 'البحرين',
    latitude: 26.2285,
    longitude: 50.586,
    defaultMethod: 'UmmAlQura',
  },
  {
    id: 'muscat',
    nameAr: 'مسقط',
    countryAr: 'سلطنة عُمان',
    latitude: 23.588,
    longitude: 58.3829,
    defaultMethod: 'UmmAlQura',
  },
  {
    id: 'amman',
    nameAr: 'عمّان',
    countryAr: 'الأردن',
    latitude: 31.9454,
    longitude: 35.9284,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'jerusalem',
    nameAr: 'القدس',
    countryAr: 'فلسطين',
    latitude: 31.7683,
    longitude: 35.2137,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'damascus',
    nameAr: 'دمشق',
    countryAr: 'سوريا',
    latitude: 33.5138,
    longitude: 36.2765,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'beirut',
    nameAr: 'بيروت',
    countryAr: 'لبنان',
    latitude: 33.8938,
    longitude: 35.5018,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'baghdad',
    nameAr: 'بغداد',
    countryAr: 'العراق',
    latitude: 33.3152,
    longitude: 44.3661,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'sanaa',
    nameAr: 'صنعاء',
    countryAr: 'اليمن',
    latitude: 15.3694,
    longitude: 44.191,
    defaultMethod: 'UmmAlQura',
  },
  {
    id: 'khartoum',
    nameAr: 'الخرطوم',
    countryAr: 'السودان',
    latitude: 15.5007,
    longitude: 32.5599,
    defaultMethod: 'Egyptian',
  },
  {
    id: 'tripoli',
    nameAr: 'طرابلس',
    countryAr: 'ليبيا',
    latitude: 32.8872,
    longitude: 13.1913,
    defaultMethod: 'Egyptian',
  },
  {
    id: 'tunis',
    nameAr: 'تونس',
    countryAr: 'تونس',
    latitude: 36.8065,
    longitude: 10.1815,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'algiers',
    nameAr: 'الجزائر',
    countryAr: 'الجزائر',
    latitude: 36.7538,
    longitude: 3.0588,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'rabat',
    nameAr: 'الرباط',
    countryAr: 'المغرب',
    latitude: 34.0209,
    longitude: -6.8416,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'casablanca',
    nameAr: 'الدار البيضاء',
    countryAr: 'المغرب',
    latitude: 33.5731,
    longitude: -7.5898,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'istanbul',
    nameAr: 'إسطنبول',
    countryAr: 'تركيا',
    latitude: 41.0082,
    longitude: 28.9784,
    defaultMethod: 'Turkey',
  },
  {
    id: 'kualalumpur',
    nameAr: 'كوالالمبور',
    countryAr: 'ماليزيا',
    latitude: 3.139,
    longitude: 101.6869,
    defaultMethod: 'Singapore',
  },
  {
    id: 'jakarta',
    nameAr: 'جاكرتا',
    countryAr: 'إندونيسيا',
    latitude: -6.2088,
    longitude: 106.8456,
    defaultMethod: 'Singapore',
  },
  {
    id: 'london',
    nameAr: 'لندن',
    countryAr: 'المملكة المتحدة',
    latitude: 51.5074,
    longitude: -0.1278,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'paris',
    nameAr: 'باريس',
    countryAr: 'فرنسا',
    latitude: 48.8566,
    longitude: 2.3522,
    defaultMethod: 'UOIF',
  },
  {
    id: 'lyon',
    nameAr: 'ليون',
    countryAr: 'فرنسا',
    latitude: 45.764,
    longitude: 4.8357,
    defaultMethod: 'UOIF',
  },
  {
    id: 'marseille',
    nameAr: 'مارسيليا',
    countryAr: 'فرنسا',
    latitude: 43.2965,
    longitude: 5.3698,
    defaultMethod: 'UOIF',
  },
  {
    id: 'berlin',
    nameAr: 'برلين',
    countryAr: 'ألمانيا',
    latitude: 52.52,
    longitude: 13.405,
    defaultMethod: 'MuslimWorldLeague',
  },
  {
    id: 'newyork',
    nameAr: 'نيويورك',
    countryAr: 'الولايات المتحدة',
    latitude: 40.7128,
    longitude: -74.006,
    defaultMethod: 'NorthAmerica',
  },
];

export function isCoordinatesInFrance(lat: number, lng: number): boolean {
  return lat >= 41.3 && lat <= 51.2 && lng >= -5.2 && lng <= 9.6;
}

export function inferCalculationMethod(
  countryCode: string | undefined,
  lat: number,
  lng: number
): CalculationMethodId {
  const cc = (countryCode || '').toLowerCase();
  if (cc === 'fr' || isCoordinatesInFrance(lat, lng)) return 'UOIF';
  if (cc === 'sa') return 'UmmAlQura';
  if (cc === 'ae') return 'Dubai';
  if (cc === 'qa') return 'Qatar';
  if (cc === 'kw') return 'Kuwait';
  if (cc === 'eg' || cc === 'sd') return 'Egyptian';
  if (cc === 'tr') return 'Turkey';
  if (cc === 'pk' || cc === 'in' || cc === 'af' || cc === 'bd') return 'Karachi';
  if (cc === 'us' || cc === 'ca') return 'NorthAmerica';
  if (cc === 'my' || cc === 'id' || cc === 'sg' || cc === 'bn') return 'Singapore';
  return 'MuslimWorldLeague';
}

export function resolveCityFromCoords(lat: number, lng: number): CityOption {
  let nearest: CityOption | null = null;
  let minDist = Infinity;
  for (const c of CITIES) {
    const d = Math.hypot(c.latitude - lat, c.longitude - lng);
    if (d < minDist) {
      minDist = d;
      nearest = c;
    }
  }

  const inFrance = isCoordinatesInFrance(lat, lng);
  const method = inFrance ? 'UOIF' : nearest?.defaultMethod ?? inferCalculationMethod(undefined, lat, lng);

  if (nearest && minDist < 0.45) {
    return {
      ...nearest,
      latitude: lat,
      longitude: lng,
      defaultMethod: method,
      isCustomGps: true,
    };
  }

  return {
    id: `gps-${lat}-${lng}`,
    nameAr: 'موقعي الحالي (GPS)',
    countryAr: `${lat.toFixed(2)}° , ${lng.toFixed(2)}°`,
    latitude: lat,
    longitude: lng,
    defaultMethod: method,
    isCustomGps: true,
  };
}

export const CALCULATION_METHOD_LABELS: Record<
  CityOption['defaultMethod'],
  { nameAr: string; descriptionAr: string }
> = {
  UmmAlQura: {
    nameAr: 'أم القرى (مكة المكرمة)',
    descriptionAr: 'المعتمد في المملكة العربية السعودية',
  },
  MuslimWorldLeague: {
    nameAr: 'رابطة العالم الإسلامي',
    descriptionAr: 'مناسب لأوروبا وبلاد الشام والمغرب العربي',
  },
  UOIF: {
    nameAr: 'اتحاد المنظمات الإسلامية في فرنسا (UOIF / Musulmans de France)',
    descriptionAr: 'المعتمد في فرنسا (زاوية الفجر والعشاء 12°)',
  },
  Egyptian: {
    nameAr: 'الهيئة المصرية العامة للمساحة',
    descriptionAr: 'مصر والسودان وأغلب الدول الإفريقية',
  },
  Dubai: {
    nameAr: 'الإمارات العربية المتحدة (دبي)',
    descriptionAr: 'دائرة الشؤون الإسلامية بدبي',
  },
  Qatar: {
    nameAr: 'قطر (التقويم القطري)',
    descriptionAr: 'وزارة الأوقاف والشؤون الإسلامية',
  },
  Kuwait: {
    nameAr: 'الكويت',
    descriptionAr: 'وزارة الأوقاف والشؤون الإسلامية',
  },
  Karachi: {
    nameAr: 'جامعة العلوم الإسلامية بكراتشي',
    descriptionAr: 'باكستان والهند وأفغانستان',
  },
  NorthAmerica: {
    nameAr: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
    descriptionAr: 'الولايات المتحدة وكندا',
  },
  Turkey: {
    nameAr: 'رئاسة الشؤون الدينية التركية (ديانت)',
    descriptionAr: 'تركيا والبلقان',
  },
  Singapore: {
    nameAr: 'سنغافورة وجنوب شرق آسيا',
    descriptionAr: 'ماليزيا وإندونيسيا وسنغافورة',
  },
};
