const placesCache = new Map();

export const RADIUS_OPTIONS = [5, 10, 25, 50, 100];
export const DEFAULT_RADIUS_KM = 50;

export const ATTRACTION_CATEGORIES = [
  'Tourist Attractions',
  'Museums',
  'Historical Places',
  'Parks',
  'Beaches',
  'Religious Places',
  'Viewpoints',
  'Entertainment',
];

// Official Geoapify Places v2 categories mapped per TravelMate category
export const GEOAPIFY_CATEGORY_QUERIES = [
  { label: 'Beaches', categories: 'beach,beach.beach_resort', limit: 12 },
  { label: 'Museums', categories: 'entertainment.museum', limit: 12 },
  { label: 'Parks', categories: 'leisure.park', limit: 12 },
  { label: 'Historical Places', categories: 'tourism.sights,heritage', limit: 12 },
  { label: 'Viewpoints', categories: 'tourism.attraction.viewpoint', limit: 10 },
  { label: 'Religious Places', categories: 'religion', limit: 10 },
  { label: 'Tourist Attractions', categories: 'tourism.attraction', limit: 12 },
  { label: 'Entertainment', categories: 'entertainment', limit: 10 },
];

// ArcGIS World Geocoding POI categories (free, keyless, CORS-enabled fallback)
const ARCGIS_CATEGORY_QUERIES = [
  { label: 'Beaches', category: 'Beach', limit: 12 },
  { label: 'Museums', category: 'Museum', limit: 12 },
  { label: 'Parks', category: 'Park', limit: 12 },
  { label: 'Historical Places', category: 'Historical Monument,Monument,Castle', limit: 12 },
  { label: 'Tourist Attractions', category: 'Tourist Attraction,Landmark', limit: 12 },
  { label: 'Religious Places', category: 'Church,Mosque,Temple,Synagogue', limit: 10 },
  { label: 'Viewpoints', category: 'Scenic Overlook', limit: 10 },
  { label: 'Entertainment', category: 'Amusement Park,Zoo,Aquarium,Theater', limit: 10 },
];

export const CATEGORY_STYLE = {
  'Tourist Attractions': {
    color: '#0D9488',
    bg: 'bg-teal-50',
    text: 'text-teal-800',
    border: 'border-teal-200',
  },
  Museums: {
    color: '#0F766E',
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
  },
  'Historical Places': {
    color: '#B45309',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
  },
  Parks: {
    color: '#15803D',
    bg: 'bg-green-50',
    text: 'text-green-800',
    border: 'border-green-200',
  },
  Beaches: {
    color: '#0284C7',
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
  },
  'Religious Places': {
    color: '#7C3AED',
    bg: 'bg-violet-50',
    text: 'text-violet-800',
    border: 'border-violet-200',
  },
  Viewpoints: {
    color: '#C2410C',
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-200',
  },
  Entertainment: {
    color: '#DB2777',
    bg: 'bg-pink-50',
    text: 'text-pink-800',
    border: 'border-pink-200',
  },
};

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

export function hasGeoapifyKey() {
  return Boolean(import.meta.env.VITE_GEOAPIFY_API_KEY?.trim());
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(id);
          reject(new DOMException('Aborted', 'AbortError'));
        },
        { once: true }
      );
    }
  });
}

function classifyGeoapifyFeature(propsCategories = [], queriedLabel) {
  const joined = propsCategories.join(' ').toLowerCase();
  if (joined.includes('beach')) return 'Beaches';
  if (joined.includes('entertainment.museum')) return 'Museums';
  if (joined.includes('tourism.attraction.viewpoint')) return 'Viewpoints';
  if (joined.includes('leisure.park')) return 'Parks';
  if (joined.includes('religion')) return 'Religious Places';
  if (joined.includes('heritage') || joined.includes('tourism.sights')) return 'Historical Places';
  if (joined.includes('tourism.attraction')) return 'Tourist Attractions';
  if (joined.includes('entertainment')) return 'Entertainment';
  return queriedLabel || 'Tourist Attractions';
}

function buildGeoapifyAddress(props) {
  if (props.formatted) return props.formatted;
  return [props.address_line1, props.address_line2].filter(Boolean).join(', ');
}

function normalizeGeoapifyFeature(feat, queriedLabel, centerLat, centerLon) {
  const props = feat.properties || {};
  const name = props.name || props.address_line1;
  if (!name) return null;

  const [pLon, pLat] = feat.geometry?.coordinates || [];
  if (!Number.isFinite(pLat) || !Number.isFinite(pLon)) return null;

  const category = classifyGeoapifyFeature(props.categories, queriedLabel);
  const distanceKm =
    typeof props.distance === 'number'
      ? Number((props.distance / 1000).toFixed(1))
      : Number(haversineKm(centerLat, centerLon, pLat, pLon).toFixed(1));

  const raw = props.datasource?.raw || {};
  const website = props.website || raw.website || raw['contact:website'] || raw.url || '';
  const description = props.description || raw.description || raw['description:en'] || '';
  const address = buildGeoapifyAddress(props);

  return {
    id: `geo-${props.place_id || `${pLat}-${pLon}-${name}`}`,
    name: name.trim(),
    category,
    lat: pLat,
    lon: pLon,
    distanceKm,
    address,
    description,
    website,
  };
}

async function queryGeoapifyCategory(lat, lon, radiusMeters, categorySpec, apiKey, signal) {
  const url = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(
    categorySpec.categories
  )}&filter=circle:${lon},${lat},${radiusMeters}&bias=proximity:${lon},${lat}&limit=${
    categorySpec.limit
  }&apiKey=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, { signal });
  if (res.status === 401 || res.status === 403) {
    throw new Error('Invalid or unauthorized Geoapify API key.');
  }
  if (res.status === 429) {
    throw new Error('Geoapify rate limit reached. Using backup places provider.');
  }
  if (!res.ok) {
    throw new Error(`Geoapify returned status ${res.status}`);
  }

  const data = await res.json();
  const features = Array.isArray(data.features) ? data.features : [];
  return features
    .map((f) => normalizeGeoapifyFeature(f, categorySpec.label, lat, lon))
    .filter(Boolean);
}

async function fetchFromGeoapify(lat, lon, radiusKm, categoryFilter, signal) {
  const apiKey = import.meta.env.VITE_GEOAPIFY_API_KEY?.trim();
  if (!apiKey) return null;

  const radiusMeters = Math.round(radiusKm * 1000);

  if (categoryFilter && categoryFilter !== 'All') {
    const spec = GEOAPIFY_CATEGORY_QUERIES.find((c) => c.label === categoryFilter);
    if (!spec) return [];
    const items = await queryGeoapifyCategory(
      lat,
      lon,
      radiusMeters,
      { ...spec, limit: 20 },
      apiKey,
      signal
    );
    return items.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  const batch1 = GEOAPIFY_CATEGORY_QUERIES.slice(0, 4);
  const batch2 = GEOAPIFY_CATEGORY_QUERIES.slice(4);

  const res1 = await Promise.all(
    batch1.map((spec) => queryGeoapifyCategory(lat, lon, radiusMeters, spec, apiKey, signal))
  );
  await sleep(260, signal);
  const res2 = await Promise.all(
    batch2.map((spec) => queryGeoapifyCategory(lat, lon, radiusMeters, spec, apiKey, signal))
  );

  const seen = new Set();
  const merged = [];
  for (const list of [...res1, ...res2]) {
    for (const item of list) {
      const key = item.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
  }

  return merged.sort((a, b) => a.distanceKm - b.distanceKm);
}

async function queryArcGisCategory(lat, lon, radiusKm, spec, signal) {
  const radiusMeters = Math.round(radiusKm * 1000);
  const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?category=${encodeURIComponent(
    spec.category
  )}&location=${lon},${lat}&distance=${radiusMeters}&maxLocations=${
    spec.limit
  }&langCode=EN&outFields=PlaceName,Type,Place_addr,URL&f=json`;

  const res = await fetch(url, { signal });
  if (!res.ok) return [];

  const data = await res.json();
  const candidates = Array.isArray(data.candidates) ? data.candidates : [];
  const items = [];

  for (const cand of candidates) {
    const attrs = cand.attributes || {};
    const name = (attrs.PlaceName || cand.address || '').trim();
    if (!name) continue;

    const pLat = cand.location?.y;
    const pLon = cand.location?.x;
    if (!Number.isFinite(pLat) || !Number.isFinite(pLon)) continue;

    const distanceKm = Number(haversineKm(lat, lon, pLat, pLon).toFixed(1));
    if (distanceKm > radiusKm) continue;

    const typeLabel = attrs.Type || spec.label;
    const address = attrs.Place_addr || '';
    const website = attrs.URL || '';

    items.push({
      id: `arcgis-${spec.label}-${pLat.toFixed(4)}-${pLon.toFixed(4)}-${name}`,
      name,
      category: spec.label,
      lat: pLat,
      lon: pLon,
      distanceKm,
      address,
      description: typeLabel
      ? `${typeLabel} ${distanceKm === 0 ? 'near city center' : `located ${distanceKm} km away`}.`
      : '',
      website: website && /^https?:\/\//i.test(website) ? website : '',
    });
  }

  return items;
}

async function fetchFromArcGIS(lat, lon, radiusKm, categoryFilter, signal) {
  const specs =
    categoryFilter && categoryFilter !== 'All'
      ? ARCGIS_CATEGORY_QUERIES.filter((s) => s.label === categoryFilter).map((s) => ({
          ...s,
          limit: 20,
        }))
      : ARCGIS_CATEGORY_QUERIES;

  const lists = await Promise.all(
    specs.map((spec) =>
      queryArcGisCategory(lat, lon, radiusKm, spec, signal).catch((err) => {
        if (err?.name === 'AbortError' || signal?.aborted) throw err;
        return [];
      })
    )
  );

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const seen = new Set();
  const merged = [];
  for (const list of lists) {
    for (const item of list) {
      const key = item.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
  }

  return merged.sort((a, b) => a.distanceKm - b.distanceKm);
}

function classifyOsmTags(tags = {}) {
  if (tags.natural === 'beach' || tags.leisure === 'beach_resort') return 'Beaches';
  if (tags.tourism === 'museum' || tags.tourism === 'gallery') return 'Museums';
  if (tags.tourism === 'viewpoint') return 'Viewpoints';
  if (tags.leisure === 'park' || tags.leisure === 'garden' || tags.leisure === 'nature_reserve') {
    return 'Parks';
  }
  if (tags.amenity === 'place_of_worship' || tags.religion) return 'Religious Places';
  if (tags.historic) return 'Historical Places';
  if (
    tags.tourism === 'theme_park' ||
    tags.tourism === 'zoo' ||
    tags.tourism === 'aquarium' ||
    tags.amenity === 'theatre' ||
    tags.amenity === 'cinema'
  ) {
    return 'Entertainment';
  }
  return 'Tourist Attractions';
}

function formatOsmAddress(tags = {}) {
  const parts = [
    tags['addr:housenumber'] && tags['addr:street']
      ? `${tags['addr:housenumber']} ${tags['addr:street']}`
      : tags['addr:street'],
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
    tags['addr:state'],
  ].filter(Boolean);
  return parts.join(', ');
}

async function fetchFromOverpass(lat, lon, radiusKm, categoryFilter, signal) {
  const radiusMeters = Math.round(radiusKm * 1000);
  const perTagLimit = categoryFilter && categoryFilter !== 'All' ? 25 : 8;

  const statements = {
    Beaches: `
      node["natural"="beach"]["name"](around:${radiusMeters},${lat},${lon});
      node["leisure"="beach_resort"]["name"](around:${radiusMeters},${lat},${lon});
    `,
    Museums: `
      node["tourism"~"^(museum|gallery)$"]["name"](around:${radiusMeters},${lat},${lon});
    `,
    Parks: `
      node["leisure"~"^(park|garden)$"]["name"](around:${radiusMeters},${lat},${lon});
    `,
    'Historical Places': `
      node["historic"~"^(monument|memorial|castle|fort|ruins|archaeological_site|heritage)$"]["name"](around:${radiusMeters},${lat},${lon});
    `,
    Viewpoints: `
      node["tourism"="viewpoint"]["name"](around:${radiusMeters},${lat},${lon});
    `,
    'Religious Places': `
      node["amenity"="place_of_worship"]["name"](around:${radiusMeters},${lat},${lon});
    `,
    'Tourist Attractions': `
      node["tourism"="attraction"]["name"](around:${radiusMeters},${lat},${lon});
    `,
    Entertainment: `
      node["tourism"~"^(theme_park|zoo|aquarium)$"]["name"](around:${radiusMeters},${lat},${lon});
      node["amenity"~"^(theatre|cinema)$"]["name"](around:${radiusMeters},${lat},${lon});
    `,
  };

  let bodyQuery;
  if (categoryFilter && categoryFilter !== 'All' && statements[categoryFilter]) {
    bodyQuery = `[out:json][timeout:10];
(${statements[categoryFilter]});
out ${perTagLimit};`;
  } else {
    const blocks = Object.values(statements)
      .map((st) => `(${st});\nout ${perTagLimit};`)
      .join('\n');
    bodyQuery = `[out:json][timeout:12];\n${blocks}`;
  }

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);
    const onAbort = () => controller.abort();
    if (signal) signal.addEventListener('abort', onAbort, { once: true });

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body: `data=${encodeURIComponent(bodyQuery)}`,
      });

      clearTimeout(timeoutId);
      if (signal) signal.removeEventListener('abort', onAbort);
      if (!response.ok) continue;

      const data = await response.json();
      const elements = Array.isArray(data.elements) ? data.elements : [];
      const seen = new Set();
      const parsed = [];

      for (const el of elements) {
        const name = el.tags?.['name:en'] || el.tags?.name;
        if (!name) continue;
        const key = name.trim().toLowerCase();
        if (seen.has(key)) continue;

        const elLat = el.lat ?? el.center?.lat;
        const elLon = el.lon ?? el.center?.lon;
        if (!Number.isFinite(elLat) || !Number.isFinite(elLon)) continue;

        seen.add(key);
        const category = classifyOsmTags(el.tags);
        const distanceKm = Number(haversineKm(lat, lon, elLat, elLon).toFixed(1));
        if (distanceKm > radiusKm) continue;

        parsed.push({
          id: `osm-${el.type}-${el.id}`,
          name: name.trim(),
          category,
          lat: elLat,
          lon: elLon,
          distanceKm,
          address: formatOsmAddress(el.tags),
          description: el.tags?.['description:en'] || el.tags?.description || '',
          website: el.tags?.website || el.tags?.['contact:website'] || el.tags?.url || '',
        });
      }

      if (parsed.length > 0) {
        return parsed.sort((a, b) => a.distanceKm - b.distanceKm);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      if (signal) signal.removeEventListener('abort', onAbort);
      if (signal?.aborted) throw err;
    }
  }

  return [];
}

export async function fetchNearbyAttractions({
  lat,
  lon,
  radiusKm = DEFAULT_RADIUS_KM,
  category = 'All',
  signal,
}) {
  const nLat = Number(lat);
  const nLon = Number(lon);
  const nRadius = Number(radiusKm) || DEFAULT_RADIUS_KM;

  if (!Number.isFinite(nLat) || !Number.isFinite(nLon)) {
    throw new Error('Invalid destination coordinates.');
  }

  const cacheKey = `${nLat.toFixed(2)},${nLon.toFixed(2)}:${nRadius}:${category}`;
  if (placesCache.has(cacheKey)) {
    return placesCache.get(cacheKey);
  }

  // 1. Primary: Geoapify Places API (when VITE_GEOAPIFY_API_KEY is configured in .env)
  let geoapifyNotice = '';
  if (hasGeoapifyKey()) {
    try {
      const geoItems = await fetchFromGeoapify(nLat, nLon, nRadius, category, signal);
      if (geoItems && geoItems.length > 0) {
        const payload = {
          items: geoItems,
          provider: 'Geoapify Places API',
          radiusKm: nRadius,
          usingFallback: false,
          notice: '',
        };
        placesCache.set(cacheKey, payload);
        return payload;
      }
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      geoapifyNotice = err.message;
    }
  } else {
    geoapifyNotice =
      'VITE_GEOAPIFY_API_KEY is not set in .env — using ArcGIS Places fallback. Add a free Geoapify key in .env to enable Geoapify Places API as primary.';
  }

  // 2. Fast Keyless Fallback: ArcGIS World Places (sub-second, category-accurate worldwide)
  const arcgisItems = await fetchFromArcGIS(nLat, nLon, nRadius, category, signal).catch((err) => {
    if (err.name === 'AbortError') throw err;
    return [];
  });

  if (arcgisItems.length > 0) {
    const payload = {
      items: arcgisItems,
      provider: 'ArcGIS Places',
      radiusKm: nRadius,
      usingFallback: true,
      notice: '',
    };
    placesCache.set(cacheKey, payload);
    return payload;
  }

  // 3. Secondary Fallback: OpenStreetMap Overpass API
  const overpassItems = await fetchFromOverpass(nLat, nLon, nRadius, category, signal);
  const payload = {
    items: overpassItems,
    provider: 'OpenStreetMap',
    radiusKm: nRadius,
    usingFallback: true,
    notice: '',
  };
  if (overpassItems.length > 0) {
    placesCache.set(cacheKey, payload);
  }
  return payload;
}
