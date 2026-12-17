const searchCache = new Map();

function inferCategory(placeType = '', placeClass = '', displayName = '') {
  const lower = `${placeType} ${placeClass} ${displayName}`.toLowerCase();
  if (lower.includes('island') || lower.includes('archipelago')) return 'Island & Coast';
  if (lower.includes('beach') || lower.includes('coast') || lower.includes('bay')) {
    return 'Beach & Coast';
  }
  if (
    lower.includes('mountain') ||
    lower.includes('peak') ||
    lower.includes('valley') ||
    lower.includes('park') ||
    lower.includes('alpine')
  ) {
    return 'Mountains & Nature';
  }
  if (lower.includes('historic') || lower.includes('monument') || lower.includes('heritage')) {
    return 'Heritage & Art';
  }
  return 'City & Culture';
}

function normalizeNominatimPlace(item) {
  const addr = item.address || {};
  const primaryName =
    item.name ||
    addr.city ||
    addr.town ||
    addr.village ||
    addr.municipality ||
    addr.state ||
    addr.country ||
    (item.display_name ? item.display_name.split(',')[0].trim() : 'Unknown');

  const country = addr.country || (item.display_name ? item.display_name.split(',').slice(-1)[0].trim() : '');
  const region = addr.state || addr.region || addr.county || '';

  return {
    id: `nom-${item.place_id}`,
    name: primaryName,
    country,
    region: region && region !== primaryName ? region : '',
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon),
    category: inferCategory(item.type, item.class, item.display_name),
    placeType: item.type || item.class || 'place',
    displayName: item.display_name || primaryName,
    tagline: item.display_name || `${primaryName}${country ? `, ${country}` : ''}`,
  };
}

async function fallbackOpenMeteoGeocode(query, limit = 8, signal) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=${limit}&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('Location search service is temporarily unavailable.');
  const data = await res.json();
  if (!data.results || !Array.isArray(data.results)) return [];

  return data.results.map((item) => ({
    id: `om-${item.id}`,
    name: item.name,
    country: item.country || '',
    region: item.admin1 || '',
    lat: item.latitude,
    lon: item.longitude,
    category: inferCategory(item.feature_code || '', '', item.name),
    placeType: 'city',
    displayName: [item.name, item.admin1, item.country].filter(Boolean).join(', '),
    tagline: [item.admin1, item.country].filter(Boolean).join(', '),
  }));
}

export async function searchDestinations(query, { limit = 10, signal } = {}) {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const cacheKey = `${trimmed.toLowerCase()}::${limit}`;
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey);
  }

  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    trimmed
  )}&format=jsonv2&addressdetails=1&limit=${limit}&accept-language=en`;

  try {
    const response = await fetch(url, {
      signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Nominatim returned status ${response.status}`);
    }

    const data = await response.json();
    const normalized = Array.isArray(data) ? data.map(normalizeNominatimPlace) : [];

    // Deduplicate entries that resolve to virtually the same city name + country
    const seen = new Set();
    const deduped = normalized.filter((place) => {
      const key = `${place.name.toLowerCase()}-${place.country.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return Number.isFinite(place.lat) && Number.isFinite(place.lon);
    });

    searchCache.set(cacheKey, deduped);
    return deduped;
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    // Fallback to Open-Meteo geocoding if Nominatim rate-limits or blocks
    const fallbackResults = await fallbackOpenMeteoGeocode(trimmed, limit, signal);
    searchCache.set(cacheKey, fallbackResults);
    return fallbackResults;
  }
}
