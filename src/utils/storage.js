const FAVOURITES_KEY = 'travelmate_favourites_v1';
const RECENT_WEATHER_KEY = 'travelmate_recent_weather_v1';
const RECENT_LOCATIONS_KEY = 'travelmate_recent_locations_v1';
export const FAVOURITES_EVENT = 'travelmate:favourites-changed';

export function buildDestinationId(dest) {
  const nameSlug = (dest.name || 'place')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const latNum = Number(dest.lat);
  const lonNum = Number(dest.lon);
  if (Number.isFinite(latNum) && Number.isFinite(lonNum)) {
    return `${nameSlug}-${latNum.toFixed(2)}-${lonNum.toFixed(2)}`;
  }
  return dest.id ? String(dest.id) : nameSlug;
}

export function buildDestinationUrl(dest) {
  const slug = encodeURIComponent(
    (dest.name || 'destination')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'place'
  );
  const params = new URLSearchParams({
    name: dest.name || 'Destination',
    country: dest.country || '',
    region: dest.region || '',
    lat: String(dest.lat),
    lon: String(dest.lon),
  });
  if (dest.category) params.set('category', dest.category);
  if (dest.image) params.set('image', dest.image);
  if (dest.tagline) params.set('tagline', dest.tagline);
  return `/destination/${slug}?${params.toString()}`;
}

export function getFavourites() {
  try {
    const raw = localStorage.getItem(FAVOURITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavourites(items) {
  try {
    localStorage.setItem(FAVOURITES_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(FAVOURITES_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function isFavouriteDestination(dest) {
  const id = buildDestinationId(dest);
  return getFavourites().some((item) => buildDestinationId(item) === id);
}

export function toggleFavouriteDestination(dest) {
  const current = getFavourites();
  const id = buildDestinationId(dest);
  const exists = current.some((item) => buildDestinationId(item) === id);

  let updated;
  if (exists) {
    updated = current.filter((item) => buildDestinationId(item) !== id);
  } else {
    const entry = {
      id,
      name: dest.name,
      country: dest.country || '',
      region: dest.region || '',
      lat: Number(dest.lat),
      lon: Number(dest.lon),
      category: dest.category || 'Destination',
      image: dest.image || '',
      tagline: dest.tagline || '',
      savedAt: new Date().toISOString(),
    };
    updated = [entry, ...current];
  }

  saveFavourites(updated);
  return { favourites: updated, isFavourite: !exists };
}

export function removeFavouriteById(id) {
  const updated = getFavourites().filter((item) => buildDestinationId(item) !== id);
  saveFavourites(updated);
  return updated;
}

export function getRecentWeatherCities() {
  try {
    const raw = localStorage.getItem(RECENT_WEATHER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addRecentWeatherCity(city) {
  try {
    const current = getRecentWeatherCities();
    const key = `${(city.name || '').toLowerCase()}-${Number(city.lat).toFixed(2)}`;
    const filtered = current.filter(
      (item) => `${(item.name || '').toLowerCase()}-${Number(item.lat).toFixed(2)}` !== key
    );
    const updated = [
      {
        name: city.name,
        country: city.country || '',
        region: city.region || '',
        lat: Number(city.lat),
        lon: Number(city.lon),
      },
      ...filtered,
    ].slice(0, 6);
    localStorage.setItem(RECENT_WEATHER_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function getRecentLocations() {
  try {
    const raw = localStorage.getItem(RECENT_LOCATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addRecentLocation(place) {
  if (!place?.name || !Number.isFinite(Number(place.lat)) || !Number.isFinite(Number(place.lon))) {
    return getRecentLocations();
  }
  try {
    const current = getRecentLocations();
    const key = `${place.name.toLowerCase()}-${Number(place.lat).toFixed(2)}`;
    const filtered = current.filter(
      (item) => `${(item.name || '').toLowerCase()}-${Number(item.lat).toFixed(2)}` !== key
    );
    const updated = [
      {
        id: buildDestinationId(place),
        name: place.name,
        country: place.country || '',
        region: place.region || '',
        lat: Number(place.lat),
        lon: Number(place.lon),
        category: place.category || 'City & Culture',
        image: place.image || '',
        tagline: place.tagline || '',
      },
      ...filtered,
    ].slice(0, 8);
    localStorage.setItem(RECENT_LOCATIONS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearRecentLocations() {
  try {
    localStorage.removeItem(RECENT_LOCATIONS_KEY);
  } catch {
    // ignore
  }
  return [];
}
