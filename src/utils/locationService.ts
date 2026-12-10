import { inferCalculationMethod, resolveCityFromCoords } from '../data/cities';
import { CityOption, NearbyMosque, ResolvedLanguage } from '../types';

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

interface NominatimAddress {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
  state_district?: string;
  state?: string;
  suburb?: string;
  neighbourhood?: string;
  country?: string;
  country_code?: string;
}

interface NominatimItem {
  place_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name?: string;
  address?: NominatimAddress;
}

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatMosqueDistance(distanceM: number, lang: ResolvedLanguage): string {
  if (distanceM < 1000) {
    return lang === 'ar' ? `${distanceM} م` : `${distanceM} m`;
  }
  const km = (distanceM / 1000).toFixed(1);
  return lang === 'ar' ? `${km} كم` : `${km} km`;
}

function extractCityName(item: NominatimItem): string {
  const addr = item.address;
  const fromAddr =
    addr?.city ||
    addr?.town ||
    addr?.village ||
    addr?.municipality ||
    addr?.suburb ||
    addr?.county ||
    addr?.state;
  if (fromAddr) return fromAddr;
  if (item.name) return item.name;
  return item.display_name?.split(',')[0]?.trim() || 'Location';
}

function buildCityFromNominatim(
  item: NominatimItem,
  lang: ResolvedLanguage,
  isCustomGps = false
): CityOption | null {
  const lat = parseFloat(item.lat);
  const lng = parseFloat(item.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const cityName = extractCityName(item);
  const countryName =
    item.address?.country ||
    item.display_name?.split(',').slice(-1)[0]?.trim() ||
    `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`;
  const countryCode = item.address?.country_code?.toLowerCase();
  const method = inferCalculationMethod(countryCode, lat, lng);

  return {
    id: isCustomGps
      ? `gps-${lat.toFixed(4)}-${lng.toFixed(4)}`
      : `osm-${item.place_id}-${lat.toFixed(3)}-${lng.toFixed(3)}`,
    nameAr: cityName,
    nameEn: lang === 'en' ? cityName : cityName,
    nameFr: lang === 'fr' ? cityName : cityName,
    countryAr: countryName,
    countryEn: countryName,
    countryFr: countryName,
    countryCode,
    latitude: Math.round(lat * 10000) / 10000,
    longitude: Math.round(lng * 10000) / 10000,
    defaultMethod: method,
    isCustomGps,
  };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<Response> {
  const { timeoutMs = 8000, signal: externalSignal, ...rest } = init;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    return await fetch(url, {
      ...rest,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function searchResidenceCities(
  query: string,
  lang: ResolvedLanguage,
  signal?: AbortSignal
): Promise<CityOption[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    q: trimmed,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '10',
    'accept-language': lang,
  });

  const res = await fetchWithTimeout(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    timeoutMs: 8500,
    signal,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`Nominatim search failed: ${res.status}`);
  }

  const data = (await res.json()) as NominatimItem[];
  const results: CityOption[] = [];
  const seenKeys = new Set<string>();

  for (const item of data) {
    const mapped = buildCityFromNominatim(item, lang, false);
    if (!mapped) continue;
    const dedupeKey = `${mapped.nameAr.toLowerCase()}|${mapped.countryAr.toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);
    results.push(mapped);
  }

  return results;
}

export async function reverseGeocodeResidence(
  lat: number,
  lng: number,
  lang: ResolvedLanguage,
  signal?: AbortSignal
): Promise<CityOption> {
  const fallback = resolveCityFromCoords(lat, lng);

  try {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lng.toString(),
      format: 'jsonv2',
      addressdetails: '1',
      zoom: '12',
      'accept-language': lang,
    });

    const res = await fetchWithTimeout(`${NOMINATIM_BASE}/reverse?${params.toString()}`, {
      timeoutMs: 6500,
      signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!res.ok) return fallback;
    const item = (await res.json()) as NominatimItem;
    const mapped = buildCityFromNominatim(item, lang, true);
    if (!mapped) return fallback;

    return {
      ...mapped,
      latitude: Math.round(lat * 10000) / 10000,
      longitude: Math.round(lng * 10000) / 10000,
    };
  } catch {
    return fallback;
  }
}

async function queryOverpassMosques(
  lat: number,
  lng: number,
  radiusM: number,
  signal?: AbortSignal
): Promise<OverpassElement[]> {
  const query = `[out:json][timeout:10];(node["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});relation["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng}););out center 40;`;

  let lastErr: unknown = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    if (signal?.aborted) break;
    try {
      const res = await fetchWithTimeout(endpoint, {
        method: 'POST',
        timeoutMs: 9000,
        signal,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!res.ok) {
        lastErr = new Error(`Overpass status ${res.status}`);
        continue;
      }
      const json = (await res.json()) as { elements?: OverpassElement[] };
      return json.elements ?? [];
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr ?? new Error('Overpass request failed');
}

function resolveMosqueName(tags: Record<string, string> | undefined, lang: ResolvedLanguage): string {
  const defaultWord = lang === 'ar' ? 'مسجد' : lang === 'fr' ? 'Mosquée' : 'Mosque';
  if (!tags) return defaultWord;

  const langKey = `name:${lang}`;
  const rawName =
    tags[langKey] ||
    tags.name ||
    tags['name:ar'] ||
    tags['name:en'] ||
    tags['name:fr'] ||
    tags.alt_name;

  if (rawName?.trim()) return rawName.trim();

  const street = tags['addr:street'] || tags['addr:suburb'] || tags['addr:neighbourhood'];
  if (street?.trim()) {
    return `${defaultWord} (${street.trim()})`;
  }
  return defaultWord;
}

function buildMosqueAddress(tags: Record<string, string> | undefined): string | undefined {
  if (!tags) return undefined;
  const parts = [
    tags['addr:street'],
    tags['addr:housenumber'],
    tags['addr:neighbourhood'] || tags['addr:suburb'],
    tags['addr:city'],
  ]
    .map((p) => p?.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join('، ') : undefined;
}

export async function fetchNearbyMosques(
  lat: number,
  lng: number,
  lang: ResolvedLanguage,
  signal?: AbortSignal
): Promise<NearbyMosque[]> {
  let elements = await queryOverpassMosques(lat, lng, 6000, signal);
  if (elements.length === 0 && !signal?.aborted) {
    elements = await queryOverpassMosques(lat, lng, 18000, signal);
  }

  const parsed: NearbyMosque[] = [];
  for (const el of elements) {
    const elLat = el.lat ?? el.center?.lat;
    const elLng = el.lon ?? el.center?.lon;
    if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;

    const name = resolveMosqueName(el.tags, lang);
    const distanceM = haversineDistanceMeters(lat, lng, elLat, elLng);
    parsed.push({
      id: `${el.type}-${el.id}`,
      name,
      latitude: Math.round(elLat * 100000) / 100000,
      longitude: Math.round(elLng * 100000) / 100000,
      distanceM,
      address: buildMosqueAddress(el.tags),
    });
  }

  parsed.sort((a, b) => a.distanceM - b.distanceM);

  // Deduplicate mosques with the same name within 50m (e.g., node + way for the same building)
  const deduped: NearbyMosque[] = [];
  for (const m of parsed) {
    const duplicate = deduped.find(
      (existing) =>
        existing.name.toLowerCase() === m.name.toLowerCase() &&
        haversineDistanceMeters(existing.latitude, existing.longitude, m.latitude, m.longitude) < 50
    );
    if (!duplicate) {
      deduped.push(m);
    }
    if (deduped.length >= 15) break;
  }

  return deduped;
}
