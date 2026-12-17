import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpDown,
  CloudRain,
  Compass,
  Droplets,
  ExternalLink,
  GitCompareArrows,
  Heart,
  LayoutGrid,
  List,
  Map as MapIcon,
  MapPin,
  Radar,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import MapView from '../components/MapView';
import WeatherIcon from '../components/WeatherIcon';
import { LoadingSpinner } from '../components/LoadingState';
import ErrorBanner from '../components/ErrorBanner';
import { useFavourites } from '../hooks/useFavourites';
import { fetchWeatherForecast, getWeatherInfo } from '../services/openMeteo';
import {
  ATTRACTION_CATEGORIES,
  CATEGORY_STYLE,
  DEFAULT_RADIUS_KM,
  RADIUS_OPTIONS,
  fetchNearbyAttractions,
} from '../services/places';
import { fetchDestinationMedia } from '../services/media';
import { searchDestinations } from '../services/nominatim';
import { POPULAR_DESTINATIONS, getFallbackImage } from '../data/popularDestinations';
import { addRecentLocation } from '../utils/storage';

function formatDayName(dateStr, index) {
  if (index === 0) return 'Today';
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function formatDateShort(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatClock(isoString) {
  if (!isoString || !isoString.includes('T')) return '—';
  return isoString.split('T')[1].slice(0, 5);
}

export default function DestinationDetailsPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();

  const normalizedSlug = (slug || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const slugPopular = POPULAR_DESTINATIONS.find(
    (p) =>
      p.id.toLowerCase() === normalizedSlug ||
      p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === normalizedSlug
  );

  const hasExplicitCoords =
    searchParams.get('lat') !== null && searchParams.get('lon') !== null;
  const needsSlugResolution = !hasExplicitCoords && !slugPopular && Boolean(slug);

  const [resolvedSlugPlace, setResolvedSlugPlace] = useState(null);
  const [resolvingSlug, setResolvingSlug] = useState(needsSlugResolution);
  const [slugResolveFailed, setSlugResolveFailed] = useState(false);

  useEffect(() => {
    if (!needsSlugResolution) {
      setResolvedSlugPlace(null);
      setResolvingSlug(false);
      setSlugResolveFailed(false);
      return;
    }
    const controller = new AbortController();
    setResolvingSlug(true);
    setSlugResolveFailed(false);
    const queryText = slug.replace(/-/g, ' ');
    searchDestinations(queryText, { limit: 1, signal: controller.signal })
      .then((matches) => {
        if (controller.signal.aborted) return;
        if (matches.length > 0) {
          setResolvedSlugPlace(matches[0]);
        } else {
          setSlugResolveFailed(true);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setSlugResolveFailed(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setResolvingSlug(false);
      });
    return () => controller.abort();
  }, [slug, needsSlugResolution]);

  const fallbackDest = slugPopular || resolvedSlugPlace || POPULAR_DESTINATIONS[0];
  const isReady = !needsSlugResolution || Boolean(resolvedSlugPlace);
  const name = searchParams.get('name') || fallbackDest.name;
  const country = searchParams.get('country') ?? (searchParams.get('name') ? '' : fallbackDest.country);
  const region = searchParams.get('region') ?? fallbackDest.region ?? '';
  const lat = parseFloat(searchParams.get('lat') ?? fallbackDest.lat);
  const lon = parseFloat(searchParams.get('lon') ?? fallbackDest.lon);
  const category = searchParams.get('category') || fallbackDest.category || 'Destination';
  const matchedPopular = POPULAR_DESTINATIONS.find(
    (p) => p.name.toLowerCase() === name.toLowerCase()
  );
  const paramImage = searchParams.get('image') || matchedPopular?.image || '';
  const tagline = searchParams.get('tagline') || matchedPopular?.tagline || '';

  const [media, setMedia] = useState({
    image: paramImage || getFallbackImage(category, name),
    description: tagline || `Loading travel overview for ${name}...`,
    wikiUrl: '',
  });
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState('');

  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS_KM);
  const [attractions, setAttractions] = useState([]);
  const [placesProvider, setPlacesProvider] = useState('');
  const [attractionsLoading, setAttractionsLoading] = useState(true);
  const [attractionsError, setAttractionsError] = useState('');
  const [attractionFilter, setAttractionFilter] = useState('All');
  const [sortBy, setSortBy] = useState('distance-asc');
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'list' | 'map'
  const [selectedAttraction, setSelectedAttraction] = useState(null);

  const { isFavourite, toggleFavourite } = useFavourites();

  const destinationObj = useMemo(
    () => ({
      name,
      country,
      region,
      lat,
      lon,
      category,
      image: media.image,
      tagline: tagline || media.description?.slice(0, 140),
    }),
    [name, country, region, lat, lon, category, media.image, media.description, tagline]
  );

  const saved = isFavourite(destinationObj);

  // Record destination in recently viewed/searched locations
  useEffect(() => {
    if (!isReady) return;
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      addRecentLocation({
        name,
        country,
        region,
        lat,
        lon,
        category,
        image: paramImage,
        tagline,
      });
    }
  }, [isReady, name, country, region, lat, lon, category, paramImage, tagline]);

  // Load Media & Description
  useEffect(() => {
    if (!isReady) return;
    const controller = new AbortController();
    fetchDestinationMedia(
      { name, country, category, existingImage: paramImage },
      { signal: controller.signal }
    )
      .then((res) => setMedia(res))
      .catch(() => {});

    return () => controller.abort();
  }, [isReady, name, country, category, paramImage]);

  // Load Weather
  const loadWeather = (signal) => {
    setWeatherLoading(true);
    setWeatherError('');
    fetchWeatherForecast(lat, lon, { signal })
      .then((data) => setWeather(data))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setWeatherError(err.message || 'Could not load weather forecast.');
        }
      })
      .finally(() => setWeatherLoading(false));
  };

  useEffect(() => {
    if (!isReady) return;
    const controller = new AbortController();
    loadWeather(controller.signal);
    return () => controller.abort();
  }, [isReady, lat, lon]);

  // Load Nearby Attractions (Geoapify primary -> ArcGIS / Overpass fallback)
  const loadAttractions = (signal, targetRadius = radiusKm) => {
    setAttractionsLoading(true);
    setAttractionsError('');
    setSelectedAttraction(null);
    fetchNearbyAttractions({ lat, lon, radiusKm: targetRadius, category: 'All', signal })
      .then((res) => {
        if (signal?.aborted) return;
        setAttractions(res.items || []);
        setPlacesProvider(res.provider || 'Places API');
      })
      .catch((err) => {
        if (!signal?.aborted && err.name !== 'AbortError') {
          setAttractionsError(
            err.message || 'Unable to load nearby attractions right now. Please try again.'
          );
        }
      })
      .finally(() => {
        if (!signal?.aborted) setAttractionsLoading(false);
      });
  };

  useEffect(() => {
    if (!isReady) return;
    const controller = new AbortController();
    loadAttractions(controller.signal, radiusKm);
    return () => controller.abort();
  }, [isReady, lat, lon, radiusKm]);

  const categoryCounts = useMemo(() => {
    const counts = { All: attractions.length };
    for (const cat of ATTRACTION_CATEGORIES) counts[cat] = 0;
    for (const item of attractions) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [attractions]);

  const filteredAttractions = useMemo(() => {
    const base =
      attractionFilter === 'All'
        ? attractions
        : attractions.filter((item) => item.category === attractionFilter);

    const copy = [...base];
    if (sortBy === 'distance-desc') {
      copy.sort((a, b) => b.distanceKm - a.distanceKm);
    } else if (sortBy === 'name-asc') {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      copy.sort((a, b) => a.distanceKm - b.distanceKm);
    }
    return copy;
  }, [attractions, attractionFilter, sortBy]);

  if (resolvingSlug) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <LoadingSpinner label="Locating destination..." />
      </div>
    );
  }

  if (slugResolveFailed || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <ErrorBanner
          title="Invalid destination coordinates"
          message="We could not locate this destination. Return to Explore to pick a city."
        />
        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#11382C] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  const currentInfo = weather
    ? getWeatherInfo(weather.current.weatherCode, weather.current.isDay)
    : null;
  const todayDaily = weather?.daily?.[0];

  const compareUrl = `/compare?c1Name=${encodeURIComponent(name)}&c1Country=${encodeURIComponent(
    country
  )}&c1Region=${encodeURIComponent(region)}&c1Lat=${lat}&c1Lon=${lon}`;

  const handleSelectAttractionCard = (item) => {
    setSelectedAttraction(item);
    if (viewMode === 'list') {
      setViewMode('split');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-up">
      {/* Top Breadcrumb + Actions */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 rounded-full border border-[#DDD5C8] bg-white px-4 py-2 text-xs font-semibold text-[#11382C] transition hover:border-[#0D9488] hover:text-[#0D9488]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Explore
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={compareUrl}
            className="inline-flex items-center gap-2 rounded-full border border-[#DDD5C8] bg-white px-4 py-2.5 text-xs font-semibold text-[#11382C] transition hover:border-[#0D9488] hover:text-[#0D9488] sm:text-sm"
          >
            <GitCompareArrows className="h-4 w-4 text-[#0D9488]" />
            Compare city
          </Link>

          <button
            type="button"
            onClick={() => toggleFavourite(destinationObj)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold shadow-sm transition-all sm:text-sm ${
              saved
                ? 'bg-[#0D9488] text-white hover:bg-[#0F766E]'
                : 'border border-[#11382C] bg-white text-[#11382C] hover:bg-[#11382C] hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            {saved ? 'Saved in Favourites' : 'Add to Favourites'}
          </button>
        </div>
      </div>

      {/* Hero Photo Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-[#E4DDD2] bg-[#11382C] shadow-lg">
        <div className="aspect-[16/9] max-h-[440px] w-full">
          <img
            src={media.image}
            alt={`${name}${country ? `, ${country}` : ''}`}
            onError={(e) => {
              e.currentTarget.src = getFallbackImage(category, name);
            }}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C261E]/90 via-[#0C261E]/30 to-transparent" />

        <div className="absolute right-0 bottom-0 left-0 p-6 text-white sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#0D9488] px-3 py-1 text-xs font-semibold text-white">
              {category}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-[#E5F2ED] backdrop-blur-sm">
              {lat.toFixed(4)}°, {lon.toFixed(4)}°
            </span>
            {weather?.timezone && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-[#E5F2ED] backdrop-blur-sm">
                {weather.timezone}
              </span>
            )}
          </div>

          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
            {name}
          </h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-[#CBE4DA] sm:text-base">
            <MapPin className="h-4 w-4 text-[#5EEAD4]" />
            {[region, country].filter(Boolean).join(', ') || 'International Destination'}
          </p>
        </div>
      </div>

      {/* Overview + Current Weather Row */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Description & Location Info */}
        <div className="rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs lg:col-span-2 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold text-[#11382C]">About {name}</h2>
            {media.wikiUrl && (
              <a
                href={media.wikiUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:underline"
              >
                Wikipedia
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#43544E] sm:text-base">
            {media.description}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#EEE8DD] bg-[#FAF8F5] p-4">
              <p className="text-[11px] font-bold tracking-wider text-[#6A7B75] uppercase">
                Coordinates
              </p>
              <p className="mt-1 text-sm font-bold text-[#11382C]">
                {lat.toFixed(3)}°, {lon.toFixed(3)}°
              </p>
            </div>
            <div className="rounded-2xl border border-[#EEE8DD] bg-[#FAF8F5] p-4">
              <p className="text-[11px] font-bold tracking-wider text-[#6A7B75] uppercase">
                Country / Region
              </p>
              <p className="mt-1 truncate text-sm font-bold text-[#11382C]">
                {[region, country].filter(Boolean).join(', ') || 'Global'}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EEE8DD] bg-[#FAF8F5] p-4">
              <p className="flex items-center gap-1 text-[11px] font-bold tracking-wider text-[#6A7B75] uppercase">
                <Sunrise className="h-3.5 w-3.5 text-amber-500" />
                Sunrise
              </p>
              <p className="mt-1 text-sm font-bold text-[#11382C]">
                {formatClock(todayDaily?.sunrise)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EEE8DD] bg-[#FAF8F5] p-4">
              <p className="flex items-center gap-1 text-[11px] font-bold tracking-wider text-[#6A7B75] uppercase">
                <Sunset className="h-3.5 w-3.5 text-orange-500" />
                Sunset
              </p>
              <p className="mt-1 text-sm font-bold text-[#11382C]">
                {formatClock(todayDaily?.sunset)}
              </p>
            </div>
          </div>
        </div>

        {/* Current Weather Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#11382C] to-[#0F766E] p-6 text-white shadow-md sm:p-7">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-[#A7F3D0] uppercase">
              Current Weather
            </span>
            <Link
              to={`/weather?name=${encodeURIComponent(name)}&country=${encodeURIComponent(
                country
              )}&lat=${lat}&lon=${lon}`}
              className="text-xs font-semibold text-[#5EEAD4] hover:underline"
            >
              Full dashboard &rarr;
            </Link>
          </div>

          {weatherLoading && (
            <div className="py-12 text-center text-sm text-[#D0E4DC]">Loading live forecast...</div>
          )}

          {weatherError && !weatherLoading && (
            <div className="mt-4 rounded-2xl bg-white/10 p-4 text-sm text-amber-100">
              <p>{weatherError}</p>
              <button
                type="button"
                onClick={() => loadWeather()}
                className="mt-3 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#11382C]"
              >
                Retry
              </button>
            </div>
          )}

          {weather && !weatherLoading && (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-5xl font-bold tracking-tight">
                    {weather.current.temperature}°C
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#D6EDE4]">{currentInfo?.label}</p>
                  <p className="mt-0.5 text-xs text-[#99D5C9]">
                    Feels like {weather.current.feelsLike}°C
                  </p>
                </div>
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                  <WeatherIcon
                    code={weather.current.weatherCode}
                    isDay={weather.current.isDay}
                    className="h-9 w-9"
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2.5 border-t border-white/15 pt-5">
                <div className="rounded-xl bg-white/10 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] text-[#BFE5DC]">
                    <Droplets className="h-3.5 w-3.5 text-[#5EEAD4]" />
                    Humidity
                  </div>
                  <p className="mt-1 text-sm font-bold">{weather.current.humidity}%</p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] text-[#BFE5DC]">
                    <Wind className="h-3.5 w-3.5 text-[#5EEAD4]" />
                    Wind
                  </div>
                  <p className="mt-1 text-sm font-bold">{weather.current.windSpeed} km/h</p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] text-[#BFE5DC]">
                    <CloudRain className="h-3.5 w-3.5 text-[#5EEAD4]" />
                    Rain
                  </div>
                  <p className="mt-1 text-sm font-bold">{weather.current.precipProbability}%</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 7-Day Forecast */}
      <section className="mt-8 rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#11382C]">
              7-Day Weather Forecast
            </h2>
            <p className="text-sm text-[#52635D]">
              Daily highs, lows, and rain likelihood for {name}
            </p>
          </div>
          <span className="rounded-full border border-[#E4DDD2] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#52635D]">
            Powered by Open-Meteo
          </span>
        </div>

        {weatherLoading ? (
          <LoadingSpinner label="Fetching 7-day forecast..." />
        ) : weatherError ? (
          <div className="mt-4">
            <ErrorBanner message={weatherError} onRetry={() => loadWeather()} />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {weather?.daily?.map((day, idx) => {
              const info = getWeatherInfo(day.weatherCode, 1);
              return (
                <div
                  key={day.date}
                  className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
                    idx === 0
                      ? 'border-[#0D9488] bg-[#0D9488]/5'
                      : 'border-[#ECE6DC] bg-[#FAF8F5]'
                  }`}
                >
                  <p className="text-xs font-bold text-[#11382C]">{formatDayName(day.date, idx)}</p>
                  <p className="text-[11px] text-[#6A7B75]">{formatDateShort(day.date)}</p>
                  <div className="my-3">
                    <WeatherIcon code={day.weatherCode} className="h-8 w-8" />
                  </div>
                  <p className="line-clamp-1 text-[11px] font-medium text-[#52635D]">
                    {info.label}
                  </p>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-base font-bold text-[#11382C]">{day.tempMax}°</span>
                    <span className="text-xs text-[#7A8B85]">{day.tempMin}°</span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-[#0D9488]">
                    {day.precipProbability}% rain
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Nearby Attractions & Interactive Map Upgrade */}
      <section className="mt-8 rounded-3xl border border-[#E4DDD2] bg-white p-5 shadow-xs sm:p-8">
        {/* Header & Radius + View Controls */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#EFEAE0] pb-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-bold text-[#11382C] sm:text-3xl">
                Nearby Attractions &amp; Explorer Map
              </h2>
              {placesProvider && !attractionsLoading && (
                <span className="rounded-full bg-[#0D9488]/10 px-3 py-1 text-[11px] font-semibold text-[#0D9488]">
                  via {placesProvider}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#52635D]">
              Discover sights within{' '}
              <span className="font-semibold text-[#11382C]">{radiusKm} km</span> of {name} —{' '}
              {attractionsLoading
                ? 'searching...'
                : `${filteredAttractions.length} places shown`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Radius Selector */}
            <div className="flex items-center gap-1.5 rounded-2xl border border-[#E4DDD2] bg-[#FAF8F5] p-1">
              <span className="hidden items-center gap-1 pl-2 text-[11px] font-bold text-[#52635D] uppercase sm:inline-flex">
                <Radar className="h-3.5 w-3.5 text-[#0D9488]" />
                Radius:
              </span>
              {RADIUS_OPTIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRadiusKm(r)}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                    radiusKm === r
                      ? 'bg-[#11382C] text-white shadow-xs'
                      : 'text-[#43544E] hover:bg-white hover:text-[#11382C]'
                  }`}
                >
                  {r} km
                </button>
              ))}
            </div>

            {/* Sort Selector */}
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E4DDD2] bg-[#FAF8F5] px-3 py-1.5">
              <ArrowUpDown className="h-3.5 w-3.5 text-[#0D9488]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort nearby attractions"
                className="bg-transparent text-xs font-semibold text-[#11382C] focus:outline-none"
              >
                <option value="distance-asc">Closest first</option>
                <option value="distance-desc">Farthest first</option>
                <option value="name-asc">Name A–Z</option>
              </select>
            </div>

            {/* List / Split / Map View Toggle */}
            <div className="inline-flex items-center rounded-2xl border border-[#E4DDD2] bg-[#FAF8F5] p-1">
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'split'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#43544E] hover:bg-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Split
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'list'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#43544E] hover:bg-white'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'map'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#43544E] hover:bg-white'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                Map
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          {['All', ...ATTRACTION_CATEGORIES].map((cat) => {
            const count = categoryCounts[cat] ?? 0;
            const active = attractionFilter === cat;
            const style = CATEGORY_STYLE[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setAttractionFilter(cat);
                  setSelectedAttraction(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#11382C] bg-[#11382C] text-white shadow-xs'
                    : 'border-[#E4DDD2] bg-[#FAF8F5] text-[#31423C] hover:border-[#0D9488] hover:bg-white'
                }`}
              >
                {style && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? '#5EEAD4' : style.color }}
                  />
                )}
                <span>{cat}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-[#EAE4DA] text-[#52635D]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Error Banner */}
        {!attractionsLoading && attractionsError && (
          <div className="mt-6">
            <ErrorBanner
              title="Attractions unavailable"
              message={attractionsError}
              onRetry={() => loadAttractions(undefined, radiusKm)}
            />
          </div>
        )}

        {/* Map + List Content */}
        <div
          className={`mt-6 grid gap-6 ${
            viewMode === 'split' ? 'lg:grid-cols-5' : 'grid-cols-1'
          }`}
        >
          {/* Interactive Map */}
          {viewMode !== 'list' && (
            <div className={viewMode === 'split' ? 'lg:col-span-3' : 'w-full'}>
              <MapView
                lat={lat}
                lon={lon}
                name={name}
                country={country}
                attractions={filteredAttractions}
                selectedAttraction={selectedAttraction}
                onSelectAttraction={setSelectedAttraction}
                radiusKm={radiusKm}
                heightClass={viewMode === 'map' ? 'h-[540px]' : 'h-[420px] sm:h-[500px]'}
              />

              {/* Compact Map Legend */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-[#52635D]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#11382C]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#11382C]" />
                  {name}
                </span>
                {ATTRACTION_CATEGORIES.map((cat) => (
                  <span key={cat} className="inline-flex items-center gap-1">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: CATEGORY_STYLE[cat].color }}
                    />
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Attractions List */}
          {viewMode !== 'map' && (
            <div className={viewMode === 'split' ? 'lg:col-span-2' : 'w-full'}>
              {attractionsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="animate-pulse rounded-2xl border border-[#ECE6DC] bg-[#FAF8F5] p-4"
                    >
                      <div className="h-4 w-1/2 rounded bg-[#E4DDD2]" />
                      <div className="mt-2 h-3 w-full rounded bg-[#EDE7DD]" />
                    </div>
                  ))}
                </div>
              ) : filteredAttractions.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DDD5C8] bg-[#FAF8F5] p-8 text-center">
                  <Compass className="h-8 w-8 text-[#0D9488]" />
                  <p className="mt-3 text-sm font-bold text-[#11382C]">
                    No attractions found for this filter
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-[#52635D]">
                    {attractionFilter !== 'All'
                      ? `Try switching back to "All" categories or expanding the search radius up to 100 km.`
                      : `Try increasing the radius above ${radiusKm} km to discover regional landmarks.`}
                  </p>
                  {radiusKm < 100 && (
                    <button
                      type="button"
                      onClick={() => {
                        setAttractionFilter('All');
                        setRadiusKm(100);
                      }}
                      className="mt-4 rounded-full bg-[#11382C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0D9488]"
                    >
                      Expand to 100 km
                    </button>
                  )}
                </div>
              ) : (
                <div
                  className={
                    viewMode === 'list'
                      ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
                      : 'max-h-[500px] space-y-3 overflow-y-auto pr-1'
                  }
                >
                  {filteredAttractions.map((item) => {
                    const isSelected = selectedAttraction?.id === item.id;
                    const catStyle =
                      CATEGORY_STYLE[item.category] || CATEGORY_STYLE['Tourist Attractions'];

                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectAttractionCard(item)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectAttractionCard(item);
                          }
                        }}
                        className={`flex w-full cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition ${
                          isSelected
                            ? 'border-[#0D9488] bg-[#0D9488]/8 shadow-sm'
                            : 'border-[#EAE3D7] bg-[#FAF8F5] hover:border-[#0D9488]/60 hover:bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                            >
                              {item.category}
                            </span>
                            <span className="shrink-0 text-xs font-bold text-[#0D9488]">
                              {item.distanceKm} km
                            </span>
                          </div>
                          <h3 className="mt-2.5 text-sm font-bold text-[#11382C]">{item.name}</h3>
                          {item.address && (
                            <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-[#43544E]">
                              <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-[#0D9488]" />
                              <span className="line-clamp-2">{item.address}</span>
                            </p>
                          )}
                          {item.description && (
                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#52635D]">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE6DC] pt-2.5 text-[11px] font-semibold text-[#11382C]">
                          <span className="text-[#6A7B75]">
                            {item.lat.toFixed(3)}°, {item.lon.toFixed(3)}°
                          </span>
                          <div className="flex items-center gap-3">
                            {item.website && (
                              <a
                                href={item.website}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-[#11382C] underline decoration-[#0D9488] hover:text-[#0D9488]"
                              >
                                Website
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                            <span className="text-[#0D9488]">Focus on map &rarr;</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
