import { AppLanguage, CalculationMethodId, CityOption, PrayerKey, ResolvedLanguage } from '../types';

export function resolveSystemLanguage(pref: AppLanguage): ResolvedLanguage {
  if (pref !== 'auto') return pref;
  if (typeof navigator === 'undefined') return 'ar';
  const candidates = [navigator.language, ...(navigator.languages || [])].filter(Boolean);
  for (const raw of candidates) {
    const lower = raw.toLowerCase();
    if (lower.startsWith('ar')) return 'ar';
    if (lower.startsWith('fr')) return 'fr';
    if (lower.startsWith('en')) return 'en';
  }
  return 'en';
}

const CITY_LOCALE_MAP: Record<string, { en: [string, string]; fr: [string, string] }> = {
  riyadh: { en: ['Riyadh', 'Saudi Arabia'], fr: ['Riyad', 'Arabie Saoudite'] },
  makkah: { en: ['Makkah', 'Saudi Arabia'], fr: ['La Mecque', 'Arabie Saoudite'] },
  madinah: { en: ['Madinah', 'Saudi Arabia'], fr: ['Médine', 'Arabie Saoudite'] },
  jeddah: { en: ['Jeddah', 'Saudi Arabia'], fr: ['Djeddah', 'Arabie Saoudite'] },
  dammam: { en: ['Dammam', 'Saudi Arabia'], fr: ['Dammam', 'Arabie Saoudite'] },
  cairo: { en: ['Cairo', 'Egypt'], fr: ['Le Caire', 'Égypte'] },
  alexandria: { en: ['Alexandria', 'Egypt'], fr: ['Alexandrie', 'Égypte'] },
  dubai: { en: ['Dubai', 'UAE'], fr: ['Dubaï', 'Émirats Arabes Unis'] },
  abudhabi: { en: ['Abu Dhabi', 'UAE'], fr: ['Abou Dabi', 'Émirats Arabes Unis'] },
  doha: { en: ['Doha', 'Qatar'], fr: ['Doha', 'Qatar'] },
  kuwait: { en: ['Kuwait City', 'Kuwait'], fr: ['Koweït', 'Koweït'] },
  manama: { en: ['Manama', 'Bahrain'], fr: ['Manama', 'Bahreïn'] },
  muscat: { en: ['Muscat', 'Oman'], fr: ['Mascate', 'Oman'] },
  amman: { en: ['Amman', 'Jordan'], fr: ['Amman', 'Jordanie'] },
  jerusalem: { en: ['Jerusalem', 'Palestine'], fr: ['Jérusalem', 'Palestine'] },
  damascus: { en: ['Damascus', 'Syria'], fr: ['Damas', 'Syrie'] },
  beirut: { en: ['Beirut', 'Lebanon'], fr: ['Beyrouth', 'Liban'] },
  baghdad: { en: ['Baghdad', 'Iraq'], fr: ['Bagdad', 'Irak'] },
  sanaa: { en: ['Sanaa', 'Yemen'], fr: ['Sanaa', 'Yémen'] },
  khartoum: { en: ['Khartoum', 'Sudan'], fr: ['Khartoum', 'Soudan'] },
  tripoli: { en: ['Tripoli', 'Libya'], fr: ['Tripoli', 'Libye'] },
  tunis: { en: ['Tunis', 'Tunisia'], fr: ['Tunis', 'Tunisie'] },
  algiers: { en: ['Algiers', 'Algeria'], fr: ['Alger', 'Algérie'] },
  rabat: { en: ['Rabat', 'Morocco'], fr: ['Rabat', 'Maroc'] },
  casablanca: { en: ['Casablanca', 'Morocco'], fr: ['Casablanca', 'Maroc'] },
  istanbul: { en: ['Istanbul', 'Turkey'], fr: ['Istanbul', 'Turquie'] },
  kualalumpur: { en: ['Kuala Lumpur', 'Malaysia'], fr: ['Kuala Lumpur', 'Malaisie'] },
  jakarta: { en: ['Jakarta', 'Indonesia'], fr: ['Jakarta', 'Indonésie'] },
  london: { en: ['London', 'United Kingdom'], fr: ['Londres', 'Royaume-Uni'] },
  paris: { en: ['Paris', 'France'], fr: ['Paris', 'France'] },
  lyon: { en: ['Lyon', 'France'], fr: ['Lyon', 'France'] },
  marseille: { en: ['Marseille', 'France'], fr: ['Marseille', 'France'] },
  berlin: { en: ['Berlin', 'Germany'], fr: ['Berlin', 'Allemagne'] },
  newyork: { en: ['New York', 'United States'], fr: ['New York', 'États-Unis'] },
};

export function getCityDisplayName(
  city: CityOption,
  lang: ResolvedLanguage
): { name: string; country: string; mosqueName?: string } {
  const mosqueName = city.mosqueName?.trim() || undefined;

  if (city.id.startsWith('gps-') && city.isCustomGps) {
    const hasResolvedName =
      city.nameAr &&
      city.nameAr !== 'موقعي الحالي (GPS)' &&
      !city.nameAr.includes('GPS');
    if (hasResolvedName) {
      const resolvedName =
        lang === 'en'
          ? city.nameEn || city.nameAr
          : lang === 'fr'
          ? city.nameFr || city.nameEn || city.nameAr
          : city.nameAr;
      const resolvedCountry =
        lang === 'en'
          ? city.countryEn || city.countryAr
          : lang === 'fr'
          ? city.countryFr || city.countryEn || city.countryAr
          : city.countryAr;
      return { name: resolvedName, country: resolvedCountry, mosqueName };
    }
    return {
      name:
        lang === 'ar'
          ? 'موقعي الحالي (GPS)'
          : lang === 'fr'
          ? 'Ma position (GPS)'
          : 'Current Location (GPS)',
      country: city.countryAr,
      mosqueName,
    };
  }
  if (city.id.startsWith('custom-')) {
    return {
      name:
        city.nameAr !== 'موقع مخصص'
          ? city.nameAr
          : lang === 'ar'
          ? 'موقع مخصص'
          : lang === 'fr'
          ? 'Lieu personnalisé'
          : 'Custom Location',
      country: city.countryAr,
      mosqueName,
    };
  }

  if (lang === 'en' || lang === 'fr') {
    const localized = CITY_LOCALE_MAP[city.id]?.[lang];
    if (localized) {
      return { name: localized[0], country: localized[1], mosqueName };
    }
    const localizedName =
      lang === 'fr'
        ? city.nameFr || city.nameEn || city.nameAr
        : city.nameEn || city.nameAr;
    const localizedCountry =
      lang === 'fr'
        ? city.countryFr || city.countryEn || city.countryAr
        : city.countryEn || city.countryAr;
    return { name: localizedName, country: localizedCountry, mosqueName };
  }
  return { name: city.nameAr, country: city.countryAr, mosqueName };
}

export interface TranslationPack {
  appTitle: string;
  soundOn: string;
  soundMuted: string;
  muteLabel: string;
  unmuteLabel: string;
  fullscreen: string;
  exitFullscreen: string;
  quranBtn: string;
  quranQuickPlay: string;
  quranQuickPause: string;
  gpsBtn: string;
  gpsDetecting: string;
  nav: {
    home: string;
    qibla: string;
    notifications: string;
    settings: string;
    about: string;
  };
  prayers: Record<PrayerKey, string>;
  home: {
    currentTime: string;
    timeRemaining: string;
    timeRemainingFor: (name: string, isSunrise: boolean) => string;
    afterDuration: (dur: string) => string;
    upcomingLabel: string;
    sunriseTitle: string;
    nextSunriseAfter: (dur: string) => string;
    jumuahTitle: string;
    qiblaShort: string;
    tabVerse: string;
    tabHadith: string;
    tabDua: string;
    autoCycleHint: string;
    prev: string;
    next: string;
    am: string;
    pm: string;
  };
  cityModal: {
    title: string;
    step1Label: string;
    step2Label: string;
    detectGps: string;
    detectingGps: string;
    manualCoords: string;
    cityNameOptional: string;
    latPlaceholder: string;
    lngPlaceholder: string;
    applyCoords: string;
    searchPlaceholder: string;
    searchBtn: string;
    searchingCities: string;
    searchHintMin: string;
    onlineResultsHeading: string;
    presetCitiesHeading: string;
    noResults: string;
    selectedResidenceLabel: string;
    changeCityBtn: string;
    loadingMosques: string;
    nearestMosqueBadge: string;
    noMosquesFound: string;
    mosquesFetchError: string;
    useCityDirectBtn: string;
    retryMosquesBtn: string;
    mosqueLabel: string;
    gpsUnsupported: string;
    gpsDenied: string;
    gpsFailed: string;
    invalidCoords: string;
  };
  adhanOverlay: {
    sunriseNow: string;
    adhanNow: (name: string) => string;
    playingCustom: string;
    playingBuiltinFajr: string;
    playingBuiltinRegular: string;
    playingChime: string;
    playingDua: string;
    muted: string;
    duaTitle: string;
    showDuaButton: string;
    adhkarTitle: string;
    adhkarSubtitle: (prayerName: string) => string;
    showAdhkarButton: string;
    dhikrCounter: (current: number, total: number) => string;
    autoReturnIn: (seconds: number) => string;
    backHomeButton: string;
    stopButton: string;
  };
  qibla: {
    title: string;
    subtitle: string;
    north: string;
    east: string;
    south: string;
    west: string;
    aligned: string;
    bearingLabel: string;
    distanceLabel: string;
    kmUnit: string;
    sensorTitle: string;
    enableSensor: string;
    disableSensor: string;
    manualRotateLabel: string;
    resetNorth: string;
    coordsLabel: string;
    sensorDenied: string;
    sensorUnavailable: string;
    sensorError: string;
  };
  notifications: {
    title: string;
    subtitle: string;
    testAdhan: string;
    testFajrAdhan: string;
    regularTitle: string;
    regularSubtitle: string;
    fajrTitle: string;
    fajrSubtitle: string;
    builtinRegularReady: string;
    builtinRegularBadge: string;
    builtinFajrReady: string;
    builtinFajrBadge: string;
    savedLocally: string;
    noFileSelected: string;
    changeFile: string;
    addFromDevice: string;
    listen: string;
    stopPreview: string;
    deleteBtn: string;
    volumeLabel: string;
    soundEnabled: string;
    soundDisabled: string;
    showDuaYes: string;
    showDuaNo: string;
    alertsHeading: string;
    notifGranted: string;
    enableBrowserNotif: string;
    alertOn: string;
    alertOff: string;
    invalidAudio: string;
    saveError: string;
    savedFajr: (name: string) => string;
    savedRegular: (name: string) => string;
  };
  settings: {
    title: string;
    subtitle: string;
    cityBtn: (city: string) => string;
    languageHeading: string;
    languageAuto: string;
    languageAr: string;
    languageEn: string;
    languageFr: string;
    methodHeading: string;
    madhabHeading: string;
    shafiLabel: string;
    malikiLabel: string;
    hanafiLabel: string;
    clockHeading: string;
    format24: string;
    format12: string;
    secondsOn: string;
    secondsOff: string;
    hijriHeading: string;
    hijriAuto: string;
    hijriDays: (offset: number) => string;
    screensaverHeading: string;
    enterFullscreen: string;
    exitFullscreen: string;
    wakeLockOn: string;
    wakeLockOff: string;
    wakeLockActiveHint: string;
    wakeLockPendingHint: string;
    wakeLockUnsupportedHint: string;
    oledOn: string;
    oledOff: string;
    oledHint: string;
    quranAutoPlayOn: string;
    quranAutoPlayOff: string;
    quranAutoPlayHint: string;
    autoScreensaverHeading: string;
    autoScreensaverOff: string;
    autoScreensaverMin: (min: number) => string;
    autoScreensaverHint: string;
    screensaverActiveBadge: string;
    screensaverEnteredToast: string;
    tickerStyleHeading: string;
    tickerFontLabel: string;
    tickerSizeLabel: string;
    tickerSizeSm: string;
    tickerSizeMd: string;
    tickerSizeLg: string;
    tickerSizeXl: string;
    tickerTextColorLabel: string;
    tickerBgColorLabel: string;
    tickerCustomColor: string;
    tickerResetBtn: string;
    tickerPreviewSample: string;
  };
  quran: {
    modalTitle: string;
    playingLocalLabel: string;
    nowReciting: string;
    loadingAudio: string;
    prevSurah: string;
    pause: string;
    play: string;
    nextSurah: string;
    autoPlayToggle: string;
    onLabel: string;
    offLabel: string;
    volumeLabel: string;
    localHint: string;
    changeLocal: string;
    uploadLocal: string;
    removeLocal: string;
    reciterLabel: string;
    searchSurah: string;
    localSaved: (name: string) => string;
    playError: string;
  };
  about: {
    title: string;
    subtitle: string;
    tvTitle: string;
    tvDesc: string;
    mobileTitle: string;
    mobileDesc: string;
    privacyTitle: string;
    privacyDesc: string;
    remoteTitle: string;
    remoteArrows: string;
    remoteArrowsDesc: string;
    remoteOk: string;
    remoteOkDesc: string;
    remoteBack: string;
    remoteBackDesc: string;
    remoteFs: string;
    remoteFsDesc: string;
    developerLabel: string;
    developerName: string;
    dedicationText: string;
  };
  ticker: {
    hadithTag: string;
    duaTag: string;
  };
  methods: Record<CalculationMethodId, { name: string; desc: string }>;
  duaTranslated?: string;
}

const AR_PACK: TranslationPack = {
  appTitle: 'صــلاة المــسلم',
  soundOn: 'الصوت مفعّل',
  soundMuted: 'مكتوم',
  muteLabel: 'كتم صوت الأذان',
  unmuteLabel: 'تفعيل صوت الأذان',
  fullscreen: 'شاشة توقف',
  exitFullscreen: 'تصغير',
  quranBtn: 'القرآن الكريم',
  quranQuickPlay: 'تشغيل القرآن',
  quranQuickPause: 'إيقاف القرآن',
  gpsBtn: 'GPS',
  gpsDetecting: 'تحديد الموقع...',
  nav: {
    home: 'الرئيسية',
    qibla: 'القبلة',
    notifications: 'التنبيهات',
    settings: 'الإعدادات',
    about: 'حول التطبيق',
  },
  prayers: {
    fajr: 'الفجر',
    sunrise: 'الشروق',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء',
  },
  home: {
    currentTime: 'الوقت الحالي',
    timeRemaining: 'الزمن المتبقي',
    timeRemainingFor: (name, isSunrise) =>
      isSunrise ? 'الزمن المتبقي للشروق' : `الزمن المتبقي لصلاة ${name}`,
    afterDuration: (dur) => `بعد ${dur}`,
    upcomingLabel: 'الوقت القادم',
    sunriseTitle: 'الشروق',
    nextSunriseAfter: (dur) => `الشروق القادم بعد ${dur}`,
    jumuahTitle: 'الجمعة',
    qiblaShort: 'القبلة',
    tabVerse: 'آية اليوم',
    tabHadith: 'حديث نبوي',
    tabDua: 'دعاء الأذان',
    autoCycleHint: 'تبديل تلقائي كل 5 دقائق',
    prev: 'السابق',
    next: 'التالي',
    am: 'صباحاً',
    pm: 'مساءً',
  },
  cityModal: {
    title: 'تحديد محل الإقامة وأقرب مسجد',
    step1Label: '1. المدينة محل الإقامة',
    step2Label: '2. أقرب مسجد للإقامة',
    detectGps: 'تحديد موقعي تلقائياً (GPS)',
    detectingGps: 'جاري تحديد الموقع...',
    manualCoords: 'إحداثيات يدوية',
    cityNameOptional: 'اسم المدينة (اختياري)',
    latPlaceholder: 'خط العرض (Latitude)',
    lngPlaceholder: 'خط الطول (Longitude)',
    applyCoords: 'اعتماد الإحداثيات',
    searchPlaceholder: 'ابحث عن المدينة أو الحي محل الإقامة...',
    searchBtn: 'بحث',
    searchingCities: 'جاري البحث عن المدينة...',
    searchHintMin: 'اكتب اسم المدينة أو القرية للبحث في جميع دول العالم',
    onlineResultsHeading: 'نتائج البحث عن المدن',
    presetCitiesHeading: 'المدن الرئيسية',
    noResults: 'لم يتم العثور على مدينة مطابقة. جرّب البحث باسم مختلف أو استخدم GPS.',
    selectedResidenceLabel: 'محل الإقامة المختار:',
    changeCityBtn: 'تغيير المدينة',
    loadingMosques: 'جاري البحث عن أقرب المساجد إلى محل الإقامة...',
    nearestMosqueBadge: 'الأقرب لإقامتك',
    noMosquesFound: 'لم يتم العثور على مساجد مسجلة في محيط هذه النقطة. يمكنك اعتماد مواقيت المدينة مباشرة أو إعادة البحث.',
    mosquesFetchError: 'تعذر جلب قائمة المساجد القريبة حالياً. يمكنك اعتماد مواقيت المدينة مباشرة أو إعادة المحاولة.',
    useCityDirectBtn: 'اعتماد مواقيت المدينة مباشرة',
    retryMosquesBtn: 'إعادة البحث عن المساجد',
    mosqueLabel: 'مسجد',
    gpsUnsupported: 'المتصفح أو الجهاز لا يدعم تحديد الموقع التلقائي.',
    gpsDenied: 'تم رفض إذن الموقع. يمكنك تفعيله من إعدادات الجهاز أو البحث عن المدينة يدوياً.',
    gpsFailed: 'تعذر الحصول على الإحداثيات حالياً. يرجى المحاولة مجدداً أو البحث عن المدينة.',
    invalidCoords: 'يرجى إدخال خطوط عرض (-90 إلى 90) وطول (-180 إلى 180) صحيحة.',
  },
  adhanOverlay: {
    sunriseNow: 'حان الآن موعد الشروق',
    adhanNow: (name) => `حان الآن موعد أذان ${name}`,
    playingCustom: 'جاري تشغيل ملف الأذان المضاف من جهازك',
    playingBuiltinFajr: 'جاري تشغيل أذان صلاة الفجر المدمج تلقائياً',
    playingBuiltinRegular: 'جاري تشغيل الأذان المدمج تلقائياً',
    playingChime: 'جاري تشغيل نغمة التنبيه الافتراضية',
    playingDua: 'جاري قراءة دعاء ما بعد الأذان تلقائياً',
    muted: 'التنبيه الصوتي مكتوم',
    duaTitle: 'دعاء بعد الأذان',
    showDuaButton: 'الدعاء بعد الأذان',
    adhkarTitle: 'أذكار وأدعية ما بعد الصلاة',
    adhkarSubtitle: (prayerName) => `الأذكار والأدعية المأثورة بعد صلاة ${prayerName}`,
    showAdhkarButton: 'أذكار وأدعية ما بعد الصلاة',
    dhikrCounter: (current, total) => `${current} من ${total}`,
    autoReturnIn: (seconds) => `العودة تلقائياً للشاشة الرئيسية خلال ${seconds} ث`,
    backHomeButton: 'العودة للشاشة الرئيسية',
    stopButton: 'إيقاف الأذان والعودة للشاشة',
  },
  qibla: {
    title: 'اتجاه القبلة الشريفة',
    subtitle: 'حساب فلكي دقيق من موقعك إلى الكعبة المشرفة',
    north: 'شمال',
    east: 'شرق',
    south: 'جنوب',
    west: 'غرب',
    aligned: 'أنت الآن باتجاه القبلة تماماً',
    bearingLabel: 'زاوية القبلة من الشمال',
    distanceLabel: 'المسافة إلى الكعبة',
    kmUnit: 'كم',
    sensorTitle: 'بوصلة الهاتف (مستشعر الحركة)',
    enableSensor: 'تفعيل بوصلة الجهاز',
    disableSensor: 'إيقاف البوصلة الحية',
    manualRotateLabel: 'محاكاة اتجاه الشمال يدوياً (لشاشات التلفاز):',
    resetNorth: 'إعادة للشمال (0°)',
    coordsLabel: 'إحداثيات الموقع الحالي:',
    sensorDenied: 'لم يتم منح إذن البوصلة. يمكنك استخدام المؤشر الثابت بالنسبة للشمال.',
    sensorUnavailable: 'هذا الجهاز لا يحتوي على حساس بوصلة مغناطيسي؛ استخدم زاوية الشمال الجغرافي.',
    sensorError: 'تعذر تشغيل حساس البوصلة على هذا المتصفح.',
  },
  notifications: {
    title: 'صوت الأذان المخصص والتنبيهات',
    subtitle: 'اختر ملف الأذان المفضل لديك من ذاكرة الهاتف أو التلفاز ليُحفظ ويعمل تلقائياً عند دخول الوقت',
    testAdhan: 'تجربة شاشة الأذان الآن',
    testFajrAdhan: 'تجربة أذان الفجر',
    regularTitle: 'الأذان العام (الظهر، العصر، المغرب، العشاء)',
    regularSubtitle: 'يعمل تلقائياً بصوت الأذان المدمج عند دخول الصلوات الأربع (أو استبدله بملفك)',
    fajrTitle: 'أذان صلاة الفجر',
    fajrSubtitle: 'يعمل تلقائياً بصوت أذان الفجر المدمج عند دخول وقت الفجر (أو استبدله بملفك)',
    builtinRegularReady: 'الأذان المدمج جاهز ويعمل تلقائياً للظهر والعصر والمغرب والعشاء.',
    builtinRegularBadge: 'مفعّل تلقائياً',
    builtinFajrReady: 'أذان صلاة الفجر المدمج جاهز ويعمل تلقائياً عند صلاة الفجر.',
    builtinFajrBadge: 'مفعّل تلقائياً مع الفجر',
    savedLocally: 'محفوظ محلياً على الجهاز',
    noFileSelected: 'لم يتم اختيار ملف من الجهاز بعد (سيتم استخدام نغمة الأذان المدمجة).',
    changeFile: 'تغيير ملف الأذان',
    addFromDevice: 'إضافة أذان من الجهاز',
    listen: 'استماع',
    stopPreview: 'إيقاف المعاينة',
    deleteBtn: 'حذف',
    volumeLabel: 'مستوى صوت الأذان',
    soundEnabled: 'تشغيل الصوت: مفعّل',
    soundDisabled: 'تشغيل الصوت: مكتوم',
    showDuaYes: 'إظهار دعاء الأذان: نعم',
    showDuaNo: 'إظهار دعاء الأذان: لا',
    alertsHeading: 'تفعيل التنبيه لكل وقت',
    notifGranted: 'إشعارات النظام مفعّلة',
    enableBrowserNotif: 'تفعيل إشعارات المتصفح / الهاتف',
    alertOn: 'مفعّل',
    alertOff: 'متوقف',
    invalidAudio: 'يرجى اختيار ملف صوتي صالح (MP3, WAV, OGG, M4A).',
    saveError: 'حدث خطأ أثناء حفظ الملف الصوتي.',
    savedFajr: (name) => `تم حفظ أذان الفجر "${name}" بنجاح داخل الجهاز.`,
    savedRegular: (name) => `تم حفظ الأذان الموحد "${name}" بنجاح داخل الجهاز.`,
  },
  settings: {
    title: 'إعدادات المواقيت وشاشة التوقف',
    subtitle: 'ضبط اللغة، طريقة الحساب الفلكي، التنسيق الزمني، وخيارات العرض',
    cityBtn: (city) => `المدينة: ${city}`,
    languageHeading: 'لغة التطبيق (تتبع لغة النظام تلقائياً)',
    languageAuto: 'تلقائي (حسب لغة النظام)',
    languageAr: 'العربية',
    languageEn: 'English',
    languageFr: 'Français',
    methodHeading: 'طريقة حساب مواقيت الصلاة',
    madhabHeading: 'مذهب حساب صلاة العصر',
    shafiLabel: 'الشافعي والحنبلي',
    malikiLabel: 'المالكي',
    hanafiLabel: 'الحنفي',
    clockHeading: 'تنسيق الساعة',
    format24: '24 ساعة',
    format12: '12 ساعة (ص/م)',
    secondsOn: 'إظهار الثواني: مفعّل',
    secondsOff: 'إظهار الثواني: مخفي',
    hijriHeading: 'تعديل التاريخ الهجري',
    hijriAuto: 'تلقائي (0)',
    hijriDays: (offset) => (offset > 0 ? `+${offset} يوم` : `${offset} يوم`),
    screensaverHeading: 'خيارات شاشة التوقف و Android TV',
    enterFullscreen: 'تشغيل شاشة التوقف الآن (ملء الشاشة)',
    exitFullscreen: 'إنهاء وضع شاشة التوقف',
    wakeLockOn: 'منع إغلاق الشاشة: مفعّل',
    wakeLockOff: 'منع إغلاق الشاشة: متوقف',
    wakeLockActiveHint: 'الشاشة ستبقى مضاءة كشاشة توقف',
    wakeLockPendingHint: 'سيتم تفعيل القفل عند العودة للشاشة',
    wakeLockUnsupportedHint: 'يعتمد على إعدادات المهلة في جهازك',
    oledOn: 'حماية شاشات OLED: مفعّلة',
    oledOff: 'حماية شاشات OLED: متوقفة',
    oledHint: 'إزاحة بيكسلات لطيفة لمنع احتراق شاشات التلفاز',
    quranAutoPlayOn: 'تلاوة القرآن مع شاشة التوقف: مفعّل',
    quranAutoPlayOff: 'تلاوة القرآن مع شاشة التوقف: متوقف',
    quranAutoPlayHint: 'يبدأ الاستماع للقرآن تلقائياً عند تفعيل شاشة التوقف',
    autoScreensaverHeading: 'تشغيل شاشة التوقف تلقائياً عند الثبات',
    autoScreensaverOff: 'معطّل',
    autoScreensaverMin: (min) => (min === 1 ? 'دقيقة' : min === 2 ? 'دقيقتان' : `${min} دقائق`),
    autoScreensaverHint: 'يتحول التطبيق تلقائياً إلى شاشة توقف كاملة عند عدم لمس الشاشة أو الريموت',
    screensaverActiveBadge: 'وضع شاشة التوقف • اضغط للخروج',
    screensaverEnteredToast: 'تم تفعيل وضع شاشة التوقف — المس الشاشة أو اضغط أي زر للعودة',
    tickerStyleHeading: 'تخصيص الشريط السفلي (الأدعية والأحاديث)',
    tickerFontLabel: 'نوع الخط العربي',
    tickerSizeLabel: 'حجم الخط',
    tickerSizeSm: 'صغير',
    tickerSizeMd: 'متوسط',
    tickerSizeLg: 'كبير',
    tickerSizeXl: 'كبير جداً',
    tickerTextColorLabel: 'لون الخط',
    tickerBgColorLabel: 'لون الخلفية',
    tickerCustomColor: 'لون مخصص',
    tickerResetBtn: 'استعادة الافتراضي',
    tickerPreviewSample: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ — سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
  },
  quran: {
    modalTitle: 'الاستماع إلى القرآن الكريم',
    playingLocalLabel: 'تشغيل ملف التلاوة المحفوظ على الجهاز',
    nowReciting: 'التلاوة المختارة',
    loadingAudio: 'جاري تحميل التلاوة...',
    prevSurah: 'السورة السابقة',
    pause: 'إيقاف مؤقت',
    play: 'استماع الآن',
    nextSurah: 'السورة التالية',
    autoPlayToggle: 'تشغيل تلقائي عند تفعيل شاشة التوقف',
    onLabel: 'مفعّل',
    offLabel: 'متوقف',
    volumeLabel: 'مستوى صوت التلاوة',
    localHint: 'يمكنك اختيارياً إضافة ملف قرآن MP3 من جهازك ليعمل بدون إنترنت',
    changeLocal: 'تغيير الملف',
    uploadLocal: 'ملف من الجهاز',
    removeLocal: 'حذف الملف',
    reciterLabel: 'اختر القارئ',
    searchSurah: 'ابحث عن اسم السورة أو رقمها...',
    localSaved: (name) => `تم حفظ ملف التلاوة "${name}" محلياً بنجاح.`,
    playError: 'تعذر تشغيل الصوت حالياً. تأكد من الاتصال بالإنترنت أو اختر ملفاً من جهازك.',
  },
  about: {
    title: 'صــلاة المــسلم — شاشة توقف إسلامية',
    subtitle: 'تصميم إسلامي هادئ يجمع بين دقة الحسابات الفلكية والعمل المتواصل على هواتف Android وشاشات Android TV',
    tvTitle: 'دعم Android TV وريموت التحكم',
    tvDesc: 'تخطيط أفقي مخصص لدقة 1080p و 4K مع تنقل كامل عبر أسهم الريموت (D-Pad) وحماية شاشات OLED.',
    mobileTitle: 'هواتف Android والعمل المحلي',
    mobileDesc: 'تصميم متجاوب ببطاقات كبيرة وتحديد الموقع عبر GPS وبوصلة القبلة.',
    privacyTitle: 'خصوصية ملفات الأذان',
    privacyDesc: 'يتم حفظ ملفات الأذان المضافة من جهازك محلياً داخل الجهاز ولا يتم رفعها لأي خادم خارجي.',
    remoteTitle: 'دليل أزرار الريموت ولوحة المفاتيح',
    remoteArrows: 'الأسهم (↑ ↓ ← →):',
    remoteArrowsDesc: 'التنقل بين البطاقات والقوائم',
    remoteOk: 'موافق / Enter:',
    remoteOkDesc: 'فتح التبويب أو تفعيل العنصر',
    remoteBack: 'رجوع / Esc:',
    remoteBackDesc: 'إغلاق النوافذ أو العودة للرئيسية',
    remoteFs: 'الشاشة الكاملة:',
    remoteFsDesc: 'تشغيل وضع شاشة التوقف بدون حواف',
    developerLabel: 'المطور:',
    developerName: 'Tataiat Abdellatif',
    dedicationText: 'قمت ببناء هذا التطبيق اهداءا الى روح امي وأبي رحمهما الله صدقة جارية',
  },
  ticker: {
    hadithTag: 'حديث نبوي',
    duaTag: 'دعاء',
  },
  methods: {
    UmmAlQura: { name: 'أم القرى (مكة المكرمة)', desc: 'المعتمد في المملكة العربية السعودية' },
    MuslimWorldLeague: { name: 'رابطة العالم الإسلامي', desc: 'أوروبا وبلاد الشام والمغرب العربي' },
    UOIF: {
      name: 'اتحاد المنظمات الإسلامية في فرنسا (UOIF / Musulmans de France)',
      desc: 'المعتمد في فرنسا (زاوية الفجر والعشاء 12°)',
    },
    Egyptian: { name: 'الهيئة المصرية العامة للمساحة', desc: 'مصر والسودان وأفريقيا' },
    Dubai: { name: 'الإمارات العربية المتحدة (دبي)', desc: 'دائرة الشؤون الإسلامية بدبي' },
    Qatar: { name: 'قطر (التقويم القطري)', desc: 'وزارة الأوقاف القطرية' },
    Kuwait: { name: 'الكويت', desc: 'وزارة الأوقاف الكويتية' },
    Karachi: { name: 'جامعة العلوم الإسلامية بكراتشي', desc: 'باكستان والهند وأفغانستان' },
    NorthAmerica: { name: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)', desc: 'الولايات المتحدة وكندا' },
    Turkey: { name: 'رئاسة الشؤون الدينية التركية (ديانت)', desc: 'تركيا والبلقان' },
    Singapore: { name: 'سنغافورة وجنوب شرق آسيا', desc: 'ماليزيا وإندونيسيا وسنغافورة' },
  },
};

const EN_PACK: TranslationPack = {
  appTitle: 'Salat Al-Muslim',
  soundOn: 'Sound On',
  soundMuted: 'Muted',
  muteLabel: 'Mute Adhan sound',
  unmuteLabel: 'Enable Adhan sound',
  fullscreen: 'Screensaver',
  exitFullscreen: 'Minimize',
  quranBtn: 'Holy Quran',
  quranQuickPlay: 'Play Quran',
  quranQuickPause: 'Pause Quran',
  gpsBtn: 'GPS',
  gpsDetecting: 'Locating...',
  nav: {
    home: 'Home',
    qibla: 'Qibla',
    notifications: 'Alerts',
    settings: 'Settings',
    about: 'About',
  },
  prayers: {
    fajr: 'Fajr',
    sunrise: 'Sunrise',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
  },
  home: {
    currentTime: 'Current Time',
    timeRemaining: 'Time Remaining',
    timeRemainingFor: (name, isSunrise) =>
      isSunrise ? 'Time Remaining for Sunrise' : `Time Remaining for ${name}`,
    afterDuration: (dur) => `In ${dur}`,
    upcomingLabel: 'Next',
    sunriseTitle: 'Shurûq',
    nextSunriseAfter: (dur) => `Next sunrise in ${dur}`,
    jumuahTitle: 'Jumuah',
    qiblaShort: 'Qibla',
    tabVerse: 'Daily Verse',
    tabHadith: 'Hadith',
    tabDua: 'Adhan Dua',
    autoCycleHint: 'Auto-switches every 5 min',
    prev: 'Previous',
    next: 'Next',
    am: 'AM',
    pm: 'PM',
  },
  cityModal: {
    title: 'Residence City & Nearest Mosque',
    step1Label: '1. Search Residence City',
    step2Label: '2. Nearest Mosque',
    detectGps: 'Auto-Detect Location (GPS)',
    detectingGps: 'Detecting location...',
    manualCoords: 'Manual Coordinates',
    cityNameOptional: 'City name (optional)',
    latPlaceholder: 'Latitude',
    lngPlaceholder: 'Longitude',
    applyCoords: 'Apply Coordinates',
    searchPlaceholder: 'Search your city, town, or neighborhood...',
    searchBtn: 'Search',
    searchingCities: 'Searching cities...',
    searchHintMin: 'Type any city or town name to search worldwide',
    onlineResultsHeading: 'City Search Results',
    presetCitiesHeading: 'Featured Cities',
    noResults: 'No matching city found. Try another spelling or use GPS.',
    selectedResidenceLabel: 'Selected Residence:',
    changeCityBtn: 'Change City',
    loadingMosques: 'Searching for the nearest mosques to your residence...',
    nearestMosqueBadge: 'Nearest',
    noMosquesFound: 'No registered mosques found nearby. You can use the city coordinates directly or retry.',
    mosquesFetchError: 'Unable to fetch nearby mosques right now. You can use the city directly or retry.',
    useCityDirectBtn: 'Use City Prayer Times Directly',
    retryMosquesBtn: 'Retry Mosque Search',
    mosqueLabel: 'Mosque',
    gpsUnsupported: 'Geolocation is not supported on this browser/device.',
    gpsDenied: 'Location permission denied. Enable it in settings or search for your city.',
    gpsFailed: 'Unable to fetch GPS coordinates right now. Please try again.',
    invalidCoords: 'Please enter valid latitude (-90 to 90) and longitude (-180 to 180).',
  },
  adhanOverlay: {
    sunriseNow: 'Sunrise Time Now',
    adhanNow: (name) => `Time for ${name} Adhan`,
    playingCustom: 'Playing your custom device Adhan audio',
    playingBuiltinFajr: 'Playing built-in Fajr Adhan automatically',
    playingBuiltinRegular: 'Playing built-in Adhan automatically',
    playingChime: 'Playing built-in Adhan chime',
    playingDua: 'Now reciting the post-Adhan Dua automatically',
    muted: 'Audio alert is muted',
    duaTitle: 'Dua After Adhan',
    showDuaButton: 'Post-Adhan Dua',
    adhkarTitle: 'Post-Prayer Adhkar & Duas',
    adhkarSubtitle: (prayerName) => `Authentic Sunnah Adhkar & Duas after ${prayerName} prayer`,
    showAdhkarButton: 'Post-Prayer Adhkar & Duas',
    dhikrCounter: (current, total) => `${current} / ${total}`,
    autoReturnIn: (seconds) => `Returning to main screen automatically in ${seconds}s`,
    backHomeButton: 'Return to Main Screen',
    stopButton: 'Stop Adhan & Return',
  },
  qibla: {
    title: 'Qibla Direction',
    subtitle: 'Accurate astronomical bearing from your location to the Kaaba',
    north: 'N',
    east: 'E',
    south: 'S',
    west: 'W',
    aligned: 'Aligned with the Qibla',
    bearingLabel: 'Qibla Bearing from North',
    distanceLabel: 'Distance to Kaaba',
    kmUnit: 'km',
    sensorTitle: 'Device Compass Sensor',
    enableSensor: 'Enable Compass',
    disableSensor: 'Stop Live Compass',
    manualRotateLabel: 'Simulate North direction manually (for TV):',
    resetNorth: 'Reset North (0°)',
    coordsLabel: 'Current coordinates:',
    sensorDenied: 'Compass permission denied.',
    sensorUnavailable: 'No magnetic compass sensor on this device; use North bearing.',
    sensorError: 'Unable to start compass sensor.',
  },
  notifications: {
    title: 'Custom Adhan Audio & Alerts',
    subtitle: 'Upload your own Adhan audio file from device storage to play automatically at prayer times',
    testAdhan: 'Test Adhan Screen',
    testFajrAdhan: 'Test Fajr Adhan',
    regularTitle: 'General Adhan (Dhuhr, Asr, Maghrib, Isha)',
    regularSubtitle: 'Plays automatically with the built-in Adhan for Dhuhr, Asr, Maghrib & Isha (or upload your own)',
    fajrTitle: 'Fajr Adhan',
    fajrSubtitle: 'Plays automatically with the built-in Fajr Adhan at Fajr time (or upload your own)',
    builtinRegularReady: 'Built-in Adhan is ready and plays automatically for Dhuhr, Asr, Maghrib & Isha.',
    builtinRegularBadge: 'Auto (Daily)',
    builtinFajrReady: 'Built-in Fajr Adhan is ready and plays automatically at Fajr.',
    builtinFajrBadge: 'Auto at Fajr',
    savedLocally: 'Saved locally on device',
    noFileSelected: 'No file selected yet (built-in chime will play).',
    changeFile: 'Change Adhan File',
    addFromDevice: 'Upload from Device',
    listen: 'Preview',
    stopPreview: 'Stop Preview',
    deleteBtn: 'Remove',
    volumeLabel: 'Adhan Volume',
    soundEnabled: 'Sound: Enabled',
    soundDisabled: 'Sound: Muted',
    showDuaYes: 'Show Adhan Dua: Yes',
    showDuaNo: 'Show Adhan Dua: No',
    alertsHeading: 'Prayer Alerts',
    notifGranted: 'System Notifications Enabled',
    enableBrowserNotif: 'Enable System Notifications',
    alertOn: 'Active',
    alertOff: 'Off',
    invalidAudio: 'Please select a valid audio file (MP3, WAV, OGG, M4A).',
    saveError: 'Failed to save audio file locally.',
    savedFajr: (name) => `Saved Fajr Adhan "${name}" on device.`,
    savedRegular: (name) => `Saved General Adhan "${name}" on device.`,
  },
  settings: {
    title: 'Prayer & Screensaver Settings',
    subtitle: 'Configure language, calculation method, clock format, and display options',
    cityBtn: (city) => `City: ${city}`,
    languageHeading: 'Application Language (Follows System Language)',
    languageAuto: 'Auto (System Language)',
    languageAr: 'العربية',
    languageEn: 'English',
    languageFr: 'Français',
    methodHeading: 'Calculation Method',
    madhabHeading: 'Asr Juristic Method',
    shafiLabel: 'Shafi / Hanbali',
    malikiLabel: 'Maliki',
    hanafiLabel: 'Hanafi',
    clockHeading: 'Clock Format',
    format24: '24-Hour',
    format12: '12-Hour',
    secondsOn: 'Show Seconds: On',
    secondsOff: 'Show Seconds: Off',
    hijriHeading: 'Hijri Date Offset',
    hijriAuto: 'Auto (0)',
    hijriDays: (offset) => (offset > 0 ? `+${offset} d` : `${offset} d`),
    screensaverHeading: 'Screensaver & Android TV Options',
    enterFullscreen: 'Start Screensaver Now (Fullscreen)',
    exitFullscreen: 'Exit Screensaver',
    wakeLockOn: 'Keep Screen Awake: On',
    wakeLockOff: 'Keep Screen Awake: Off',
    wakeLockActiveHint: 'Screen stays awake as a screensaver',
    wakeLockPendingHint: 'Will activate when screen is visible',
    wakeLockUnsupportedHint: 'Controlled by device display timeout',
    oledOn: 'OLED Burn-in Shift: On',
    oledOff: 'OLED Burn-in Shift: Off',
    oledHint: 'Gentle pixel shift to protect OLED TV panels',
    quranAutoPlayOn: 'Quran on Screensaver: On',
    quranAutoPlayOff: 'Quran on Screensaver: Off',
    quranAutoPlayHint: 'Automatically recites Quran when screensaver activates',
    autoScreensaverHeading: 'Auto Screensaver After Idle',
    autoScreensaverOff: 'Off',
    autoScreensaverMin: (min) => `${min} min`,
    autoScreensaverHint: 'Automatically enters pure full-screen screensaver mode when idle',
    screensaverActiveBadge: 'Screensaver Mode • Tap to Exit',
    screensaverEnteredToast: 'Screensaver Mode Active — Tap screen or press any key to exit',
    tickerStyleHeading: 'Bottom Ticker Customization (Ad\'iyah & Hadiths)',
    tickerFontLabel: 'Arabic Font Style',
    tickerSizeLabel: 'Font Size',
    tickerSizeSm: 'Small',
    tickerSizeMd: 'Medium',
    tickerSizeLg: 'Large',
    tickerSizeXl: 'Extra Large',
    tickerTextColorLabel: 'Font Color',
    tickerBgColorLabel: 'Background Color',
    tickerCustomColor: 'Custom',
    tickerResetBtn: 'Reset Defaults',
    tickerPreviewSample: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ — سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
  },
  quran: {
    modalTitle: 'Listen to the Holy Quran',
    playingLocalLabel: 'Playing saved Quran audio from device',
    nowReciting: 'Selected Recitation',
    loadingAudio: 'Loading recitation...',
    prevSurah: 'Previous Surah',
    pause: 'Pause',
    play: 'Listen Now',
    nextSurah: 'Next Surah',
    autoPlayToggle: 'Auto-play when screensaver activates',
    onLabel: 'On',
    offLabel: 'Off',
    volumeLabel: 'Quran Volume',
    localHint: 'Optionally upload a local Quran MP3 from your device for offline playback',
    changeLocal: 'Change File',
    uploadLocal: 'From Device',
    removeLocal: 'Remove',
    reciterLabel: 'Select Reciter',
    searchSurah: 'Search Surah name or number...',
    localSaved: (name) => `Saved local Quran audio "${name}" on device.`,
    playError: 'Unable to stream audio right now. Check your connection or upload a local file.',
  },
  about: {
    title: 'Salat Al-Muslim — Islamic Screensaver',
    subtitle: 'Elegant dark emerald & gold screensaver built for Android Phones and Android TV',
    tvTitle: 'Android TV & Remote Support',
    tvDesc: 'Widescreen layout for 1080p & 4K with D-Pad arrow navigation and OLED protection.',
    mobileTitle: 'Android Phone & Geolocation',
    mobileDesc: 'Responsive touch-friendly cards with automatic GPS location and Qibla compass.',
    privacyTitle: 'Local Audio Privacy',
    privacyDesc: 'Custom Adhan files are stored strictly locally in your device storage (IndexedDB).',
    remoteTitle: 'Remote & Keyboard Controls',
    remoteArrows: 'Arrows (↑ ↓ ← →):',
    remoteArrowsDesc: 'Navigate cards and menus',
    remoteOk: 'OK / Enter:',
    remoteOkDesc: 'Open or activate item',
    remoteBack: 'Back / Esc:',
    remoteBackDesc: 'Close modal or return Home',
    remoteFs: 'Fullscreen:',
    remoteFsDesc: 'Edge-to-edge screensaver mode',
    developerLabel: 'Developer:',
    developerName: 'Tataiat Abdellatif',
    dedicationText:
      'I built this application as a continuous charity (Sadaqah Jariyah) dedicated to the souls of my beloved mother and father, may Allah have mercy on them.',
  },
  ticker: {
    hadithTag: 'Prophetic Hadith',
    duaTag: 'Supplication',
  },
  methods: {
    UmmAlQura: { name: 'Umm Al-Qura (Makkah)', desc: 'Saudi Arabia standard' },
    MuslimWorldLeague: { name: 'Muslim World League', desc: 'Europe, Levant & North Africa' },
    UOIF: {
      name: 'UOIF / Musulmans de France',
      desc: 'Official France standard (12° Fajr / 12° Isha)',
    },
    Egyptian: { name: 'Egyptian General Authority', desc: 'Egypt, Sudan & Africa' },
    Dubai: { name: 'UAE (Dubai)', desc: 'Dubai Islamic Affairs' },
    Qatar: { name: 'Qatar', desc: 'Qatar Awqaf' },
    Kuwait: { name: 'Kuwait', desc: 'Kuwait Awqaf' },
    Karachi: { name: 'University of Karachi', desc: 'Pakistan, India & South Asia' },
    NorthAmerica: { name: 'ISNA (North America)', desc: 'USA & Canada' },
    Turkey: { name: 'Diyanet (Turkey)', desc: 'Turkey & Balkans' },
    Singapore: { name: 'Singapore / SE Asia', desc: 'Malaysia, Indonesia & Singapore' },
  },
  duaTranslated:
    'O Allah, Lord of this perfect call and established prayer, grant Muhammad the Wasilah and excellence, and raise him to the praiseworthy station You have promised him.',
};

const FR_PACK: TranslationPack = {
  appTitle: 'Salat Al-Muslim',
  soundOn: 'Son activé',
  soundMuted: 'Muet',
  muteLabel: 'Couper le son de l’Adhan',
  unmuteLabel: 'Activer le son de l’Adhan',
  fullscreen: 'Écran de veille',
  exitFullscreen: 'Réduire',
  quranBtn: 'Saint Coran',
  quranQuickPlay: 'Écouter le Coran',
  quranQuickPause: 'Mettre en pause',
  gpsBtn: 'GPS',
  gpsDetecting: 'Localisation...',
  nav: {
    home: 'Accueil',
    qibla: 'Qibla',
    notifications: 'Alertes',
    settings: 'Paramètres',
    about: 'À propos',
  },
  prayers: {
    fajr: 'Fajr',
    sunrise: 'Lever du soleil',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
  },
  home: {
    currentTime: 'Heure actuelle',
    timeRemaining: 'Temps restant',
    timeRemainingFor: (name, isSunrise) =>
      isSunrise ? 'Temps restant avant le lever' : `Temps restant pour ${name}`,
    afterDuration: (dur) => `Dans ${dur}`,
    upcomingLabel: 'Prochaine',
    sunriseTitle: 'Chourouk',
    nextSunriseAfter: (dur) => `Prochain lever dans ${dur}`,
    jumuahTitle: 'Jumu’a',
    qiblaShort: 'Qibla',
    tabVerse: 'Verset du jour',
    tabHadith: 'Hadith',
    tabDua: 'Doua Adhan',
    autoCycleHint: 'Alternance auto toutes les 5 min',
    prev: 'Précédent',
    next: 'Suivant',
    am: 'Matin',
    pm: 'Soir',
  },
  cityModal: {
    title: 'Ville de résidence et mosquée proche',
    step1Label: '1. Ville de résidence',
    step2Label: '2. Mosquée la plus proche',
    detectGps: 'Localisation automatique (GPS)',
    detectingGps: 'Localisation en cours...',
    manualCoords: 'Coordonnées manuelles',
    cityNameOptional: 'Nom de la ville (optionnel)',
    latPlaceholder: 'Latitude',
    lngPlaceholder: 'Longitude',
    applyCoords: 'Valider les coordonnées',
    searchPlaceholder: 'Rechercher votre ville ou commune...',
    searchBtn: 'Rechercher',
    searchingCities: 'Recherche en cours...',
    searchHintMin: 'Saisissez le nom d’une ville pour rechercher dans le monde',
    onlineResultsHeading: 'Résultats de recherche',
    presetCitiesHeading: 'Villes principales',
    noResults: 'Aucune ville trouvée. Essayez un autre nom ou utilisez le GPS.',
    selectedResidenceLabel: 'Résidence choisie :',
    changeCityBtn: 'Changer de ville',
    loadingMosques: 'Recherche des mosquées les plus proches...',
    nearestMosqueBadge: 'La plus proche',
    noMosquesFound: 'Aucune mosquée trouvée à proximité. Utilisez les horaires de la ville ou réessayez.',
    mosquesFetchError: 'Impossible de contacter le service des mosquées. Utilisez la ville directement ou réessayez.',
    useCityDirectBtn: 'Utiliser les horaires de la ville',
    retryMosquesBtn: 'Relancer la recherche',
    mosqueLabel: 'Mosquée',
    gpsUnsupported: 'La géolocalisation n’est pas prise en charge sur cet appareil.',
    gpsDenied: 'Autorisation refusée. Activez la localisation ou recherchez une ville.',
    gpsFailed: 'Impossible d’obtenir la position GPS pour le moment.',
    invalidCoords: 'Veuillez saisir une latitude (-90 à 90) et longitude (-180 à 180) valides.',
  },
  adhanOverlay: {
    sunriseNow: 'C’est l’heure du lever du soleil',
    adhanNow: (name) => `C’est l’heure de l’Adhan : ${name}`,
    playingCustom: 'Lecture de votre fichier Adhan enregistré',
    playingBuiltinFajr: 'Lecture automatique de l’Adhan du Fajr intégré',
    playingBuiltinRegular: 'Lecture automatique de l’Adhan intégré',
    playingChime: 'Lecture de la sonnerie intégrée',
    playingDua: 'Lecture automatique de la Doua après l’Adhan',
    muted: 'Le son est coupé',
    duaTitle: 'Doua après l’Adhan',
    showDuaButton: 'Doua après l’Adhan',
    adhkarTitle: 'Adhkar et Douas après la prière',
    adhkarSubtitle: (prayerName) => `Invocations et Douas authentiques après ${prayerName}`,
    showAdhkarButton: 'Adhkar et Douas après la prière',
    dhikrCounter: (current, total) => `${current} / ${total}`,
    autoReturnIn: (seconds) => `Retour automatique à l’écran principal dans ${seconds} s`,
    backHomeButton: 'Retour à l’écran principal',
    stopButton: 'Arrêter et revenir',
  },
  qibla: {
    title: 'Direction de la Qibla',
    subtitle: 'Calcul astronomique précis vers la Kaaba à La Mecque',
    north: 'N',
    east: 'E',
    south: 'S',
    west: 'O',
    aligned: 'Vous êtes orienté vers la Qibla',
    bearingLabel: 'Angle depuis le Nord',
    distanceLabel: 'Distance vers la Kaaba',
    kmUnit: 'km',
    sensorTitle: 'Boussole de l’appareil',
    enableSensor: 'Activer la boussole',
    disableSensor: 'Arrêter la boussole',
    manualRotateLabel: 'Simuler le Nord manuellement (TV) :',
    resetNorth: 'Réinitialiser (0°)',
    coordsLabel: 'Coordonnées actuelles :',
    sensorDenied: 'Autorisation de la boussole refusée.',
    sensorUnavailable: 'Aucun capteur magnétique détecté sur cet appareil.',
    sensorError: 'Impossible d’activer le capteur de boussole.',
  },
  notifications: {
    title: 'Audio Adhan personnalisé et alertes',
    subtitle: 'Ajoutez votre fichier audio d’Adhan depuis l’appareil pour le lire automatiquement',
    testAdhan: 'Tester l’écran Adhan',
    testFajrAdhan: 'Tester l’Adhan du Fajr',
    regularTitle: 'Adhan général (Dhuhr, Asr, Maghrib, Isha)',
    regularSubtitle: 'Joué automatiquement avec l’Adhan intégré pour Dhuhr, Asr, Maghrib et Isha (ou importez le vôtre)',
    fajrTitle: 'Adhan du Fajr',
    fajrSubtitle: 'Joué automatiquement avec l’Adhan du Fajr intégré (ou importez votre fichier)',
    builtinRegularReady: 'L’Adhan intégré est prêt et s’active automatiquement pour Dhuhr, Asr, Maghrib et Isha.',
    builtinRegularBadge: 'Auto (4 prières)',
    builtinFajrReady: 'L’Adhan du Fajr intégré est prêt et s’active automatiquement au Fajr.',
    builtinFajrBadge: 'Auto au Fajr',
    savedLocally: 'Enregistré localement sur l’appareil',
    noFileSelected: 'Aucun fichier choisi (sonnerie intégrée par défaut).',
    changeFile: 'Changer le fichier',
    addFromDevice: 'Ajouter depuis l’appareil',
    listen: 'Écouter',
    stopPreview: 'Arrêter',
    deleteBtn: 'Supprimer',
    volumeLabel: 'Volume de l’Adhan',
    soundEnabled: 'Son : Activé',
    soundDisabled: 'Son : Muet',
    showDuaYes: 'Afficher Doua : Oui',
    showDuaNo: 'Afficher Doua : Non',
    alertsHeading: 'Alertes par prière',
    notifGranted: 'Notifications activées',
    enableBrowserNotif: 'Activer les notifications',
    alertOn: 'Activé',
    alertOff: 'Désactivé',
    invalidAudio: 'Veuillez sélectionner un fichier audio valide (MP3, WAV, OGG, M4A).',
    saveError: 'Erreur lors de l’enregistrement du fichier audio.',
    savedFajr: (name) => `Adhan du Fajr "${name}" enregistré sur l’appareil.`,
    savedRegular: (name) => `Adhan "${name}" enregistré sur l’appareil.`,
  },
  settings: {
    title: 'Paramètres et écran de veille',
    subtitle: 'Langue, méthode de calcul, format de l’heure et affichage TV',
    cityBtn: (city) => `Ville : ${city}`,
    languageHeading: 'Langue de l’application (suit la langue du système)',
    languageAuto: 'Auto (Langue du système)',
    languageAr: 'العربية',
    languageEn: 'English',
    languageFr: 'Français',
    methodHeading: 'Méthode de calcul',
    madhabHeading: 'École juridique pour l’Asr',
    shafiLabel: 'Chafiite / Hanbalite',
    malikiLabel: 'Malikite',
    hanafiLabel: 'Hanafite',
    clockHeading: 'Format de l’horloge',
    format24: '24 heures',
    format12: '12 heures',
    secondsOn: 'Afficher les secondes : Oui',
    secondsOff: 'Afficher les secondes : Non',
    hijriHeading: 'Ajustement date Hégirienne',
    hijriAuto: 'Auto (0)',
    hijriDays: (offset) => (offset > 0 ? `+${offset} j` : `${offset} j`),
    screensaverHeading: 'Options écran de veille & Android TV',
    enterFullscreen: 'Lancer l’écran de veille (Plein écran)',
    exitFullscreen: 'Quitter l’écran de veille',
    wakeLockOn: 'Maintenir l’écran allumé : Oui',
    wakeLockOff: 'Maintenir l’écran allumé : Non',
    wakeLockActiveHint: 'L’écran reste allumé en veille',
    wakeLockPendingHint: 'S’activera au retour sur l’écran',
    wakeLockUnsupportedHint: 'Dépend de la mise en veille de l’appareil',
    oledOn: 'Protection OLED : Activée',
    oledOff: 'Protection OLED : Désactivée',
    oledHint: 'Décalage subtil des pixels pour écrans OLED',
    quranAutoPlayOn: 'Coran sur écran de veille : Activé',
    quranAutoPlayOff: 'Coran sur écran de veille : Désactivé',
    quranAutoPlayHint: 'Lance la récitation automatiquement en mode veille',
    autoScreensaverHeading: 'Écran de veille automatique après inactivité',
    autoScreensaverOff: 'Désactivé',
    autoScreensaverMin: (min) => `${min} min`,
    autoScreensaverHint: 'Active automatiquement le mode écran de veille intégral après inactivité',
    screensaverActiveBadge: 'Écran de veille • Quitter',
    screensaverEnteredToast: 'Écran de veille activé — Touchez ou appuyez sur une touche pour quitter',
    tickerStyleHeading: 'Personnalisation du bandeau inférieur',
    tickerFontLabel: 'Police arabe',
    tickerSizeLabel: 'Taille du texte',
    tickerSizeSm: 'Petit',
    tickerSizeMd: 'Moyen',
    tickerSizeLg: 'Grand',
    tickerSizeXl: 'Très grand',
    tickerTextColorLabel: 'Couleur du texte',
    tickerBgColorLabel: 'Couleur d’arrière-plan',
    tickerCustomColor: 'Personnalisé',
    tickerResetBtn: 'Réinitialiser',
    tickerPreviewSample: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ — سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
  },
  quran: {
    modalTitle: 'Écouter le Saint Coran',
    playingLocalLabel: 'Lecture du fichier Coran enregistré',
    nowReciting: 'Récitation sélectionnée',
    loadingAudio: 'Chargement de la récitation...',
    prevSurah: 'Sourate précédente',
    pause: 'Pause',
    play: 'Écouter',
    nextSurah: 'Sourate suivante',
    autoPlayToggle: 'Lecture auto à l’activation de l’écran de veille',
    onLabel: 'Activé',
    offLabel: 'Désactivé',
    volumeLabel: 'Volume du Coran',
    localHint: 'Ajoutez un fichier MP3 local depuis votre appareil pour écoute hors ligne',
    changeLocal: 'Changer le fichier',
    uploadLocal: 'Depuis l’appareil',
    removeLocal: 'Supprimer',
    reciterLabel: 'Choisir le récitateur',
    searchSurah: 'Rechercher une sourate ou un numéro...',
    localSaved: (name) => `Fichier Coran "${name}" enregistré localement.`,
    playError: 'Lecture impossible pour le moment. Vérifiez votre connexion ou utilisez un fichier local.',
  },
  about: {
    title: 'Salat Al-Muslim — Écran de veille islamique',
    subtitle: 'Interface vert émeraude et or conçue pour Android et Android TV',
    tvTitle: 'Support Android TV et télécommande',
    tvDesc: 'Affichage panoramique 1080p/4K avec navigation par flèches (D-Pad) et protection OLED.',
    mobileTitle: 'Android Mobile & Géolocalisation',
    mobileDesc: 'Cartes tactiles avec détection GPS automatique et boussole Qibla.',
    privacyTitle: 'Confidentialité audio locale',
    privacyDesc: 'Vos fichiers Adhan sont conservés localement sur votre appareil (IndexedDB).',
    remoteTitle: 'Commandes télécommande & clavier',
    remoteArrows: 'Flèches (↑ ↓ ← →) :',
    remoteArrowsDesc: 'Naviguer entre les éléments',
    remoteOk: 'OK / Entrée :',
    remoteOkDesc: 'Activer ou ouvrir l’élément',
    remoteBack: 'Retour / Échap :',
    remoteBackDesc: 'Fermer ou revenir à l’accueil',
    remoteFs: 'Plein écran :',
    remoteFsDesc: 'Mode écran de veille complet',
    developerLabel: 'Développeur :',
    developerName: 'Tataiat Abdellatif',
    dedicationText:
      'J’ai développé cette application en hommage aux âmes de ma mère et de mon père (Sadaqah Jariyah), qu’Allah leur fasse miséricorde.',
  },
  ticker: {
    hadithTag: 'Hadith prophétique',
    duaTag: 'Invocation',
  },
  methods: {
    UmmAlQura: { name: 'Umm Al-Qura (La Mecque)', desc: 'Arabie Saoudite' },
    MuslimWorldLeague: { name: 'Ligue Islamique Mondiale', desc: 'Europe, Levant et Maghreb' },
    UOIF: {
      name: 'UOIF / Musulmans de France',
      desc: 'Référence en France (Fajr 12° / Isha 12°)',
    },
    Egyptian: { name: 'Autorité Égyptienne', desc: 'Égypte, Soudan et Afrique' },
    Dubai: { name: 'Émirats (Dubaï)', desc: 'Affaires islamiques de Dubaï' },
    Qatar: { name: 'Qatar', desc: 'Calendrier du Qatar' },
    Kuwait: { name: 'Koweït', desc: 'Ministère des Awqaf du Koweït' },
    Karachi: { name: 'Université de Karachi', desc: 'Pakistan, Inde et Asie du Sud' },
    NorthAmerica: { name: 'ISNA (Amérique du Nord)', desc: 'États-Unis et Canada' },
    Turkey: { name: 'Diyanet (Turquie)', desc: 'Turquie et Balkans' },
    Singapore: { name: 'Singapour / Asie du Sud-Est', desc: 'Malaisie, Indonésie, Singapour' },
  },
  duaTranslated:
    'Ô Allah, Maître de cet appel parfait et de la prière qui va s’accomplir, accorde à Mouhammad la Wasilah et l’excellence, et élève-le au rang louable que Tu lui as promis.',
};

export const TRANSLATIONS: Record<ResolvedLanguage, TranslationPack> = {
  ar: AR_PACK,
  en: EN_PACK,
  fr: FR_PACK,
};
