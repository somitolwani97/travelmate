import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CloudRain,
  Compass,
  Droplets,
  GitCompareArrows,
  Globe,
  Lightbulb,
  MapPin,
  Mountain,
  Radar,
  Route,
  Sparkles,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import SearchBar from '../components/SearchBar';
import WeatherIcon from '../components/WeatherIcon';
import ErrorBanner from '../components/ErrorBanner';
import { POPULAR_DESTINATIONS } from '../data/popularDestinations';
import { fetchWeatherForecast, getWeatherInfo } from '../services/openMeteo';
import {
  ATTRACTION_CATEGORIES,
  CATEGORY_STYLE,
  DEFAULT_RADIUS_KM,
  RADIUS_OPTIONS,
  fetchNearbyAttractions,
  haversineKm,
} from '../services/places';
import { searchDestinations } from '../services/nominatim';
import { buildDestinationUrl } from '../utils/storage';

function formatClock(isoString) {
  if (!isoString || !isoString.includes('T')) return '—';
  return isoString.split('T')[1].slice(0, 5);
}

function formatDayShort(dateStr, idx) {
  if (idx === 0) return 'Today';
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function useCityMetrics(city, radiusKm) {
  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState('');
  const [attractions, setAttractions] = useState([]);
  const [placesProvider, setPlacesProvider] = useState('');
  const [placesError, setPlacesError] = useState('');
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [loadingPlaces, setLoadingPlaces] = useState(true);

  useEffect(() => {
    if (!city || !Number.isFinite(Number(city.lat)) || !Number.isFinite(Number(city.lon))) return;
    const controller = new AbortController();
    setLoadingWeather(true);
    setWeatherError('');

    fetchWeatherForecast(city.lat, city.lon, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setWeather(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setWeather(null);
          setWeatherError(err.message || 'Weather data unavailable.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingWeather(false);
      });

    return () => controller.abort();
  }, [city]);

  useEffect(() => {
    if (!city || !Number.isFinite(Number(city.lat)) || !Number.isFinite(Number(city.lon))) return;
    const controller = new AbortController();
    setLoadingPlaces(true);
    setPlacesError('');

    fetchNearbyAttractions({
      lat: city.lat,
      lon: city.lon,
      radiusKm,
      category: 'All',
      signal: controller.signal,
    })
      .then((res) => {
        if (!controller.signal.aborted) {
          setAttractions(res.items || []);
          setPlacesProvider(res.provider || '');
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setAttractions([]);
          setPlacesError(err.message || 'Attractions unavailable.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPlaces(false);
      });

    return () => controller.abort();
  }, [city, radiusKm]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const cat of ATTRACTION_CATEGORIES) counts[cat] = 0;
    for (const item of attractions) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [attractions]);

  const topAttractions = useMemo(() => attractions.slice(0, 5), [attractions]);

  return {
    weather,
    weatherError,
    attractions,
    topAttractions,
    categoryCounts,
    placesProvider,
    placesError,
    loadingWeather,
    loadingPlaces,
  };
}

function CitySelectorCard({ label, city, onChangeCity, metrics, accentColor }) {
  const [searchError, setSearchError] = useState('');

  const handleSubmit = async (query) => {
    setSearchError('');
    try {
      const matches = await searchDestinations(query, { limit: 1 });
      if (!matches.length) {
        setSearchError(`No city found for "${query}"`);
        return;
      }
      onChangeCity(matches[0]);
    } catch (err) {
      setSearchError(err.message || 'Search failed');
    }
  };

  const info = metrics.weather
    ? getWeatherInfo(metrics.weather.current.weatherCode, metrics.weather.current.isDay)
    : null;
  const today = metrics.weather?.daily?.[0];

  return (
    <div className="flex min-w-0 flex-col rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-white"
          style={{ backgroundColor: accentColor }}
        >
          {label}
        </span>

        <div className="flex flex-wrap gap-1.5">
          {POPULAR_DESTINATIONS.slice(0, 5).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChangeCity(preset)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                city.name.toLowerCase() === preset.name.toLowerCase()
                  ? 'bg-[#11382C] text-white'
                  : 'bg-[#F2EDE4] text-[#43544E] hover:bg-[#E4DDD2]'
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <SearchBar
          placeholder={`Search ${label.toLowerCase()} (e.g. Mumbai, London, Tokyo)...`}
          buttonLabel="Select"
          onSubmitSearch={handleSubmit}
          onSelectPlace={onChangeCity}
        />
        {searchError && <p className="mt-2 text-xs font-medium text-rose-600">{searchError}</p>}
      </div>

      {/* Weather Comparison Card Body */}
      <div className="mt-6 flex-1 rounded-2xl border border-[#ECE6DC] bg-[#FAF8F5] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#11382C]">{city.name}</h2>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#52635D]">
              <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
              {[city.region, city.country].filter(Boolean).join(', ') || 'International'}
            </p>
            <p className="mt-0.5 text-[11px] text-[#6A7B75]">
              {Number(city.lat).toFixed(3)}°, {Number(city.lon).toFixed(3)}°
            </p>
          </div>

          {!metrics.loadingWeather && metrics.weather && (
            <div className="flex items-center gap-3 rounded-2xl border border-[#E4DDD2] bg-white px-4 py-2.5">
              <WeatherIcon
                code={metrics.weather.current.weatherCode}
                isDay={metrics.weather.current.isDay}
                className="h-9 w-9"
              />
              <div className="text-right">
                <p className="text-3xl font-bold tracking-tight text-[#11382C]">
                  {metrics.weather.current.temperature}°C
                </p>
                <p className="text-[11px] font-semibold text-[#52635D]">{info?.label}</p>
              </div>
            </div>
          )}
        </div>

        {metrics.loadingWeather && (
          <div className="mt-5 grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-[#EAE4DA]" />
            ))}
          </div>
        )}

        {!metrics.loadingWeather && metrics.weatherError && (
          <div className="mt-4">
            <ErrorBanner message={metrics.weatherError} />
          </div>
        )}

        {!metrics.loadingWeather && metrics.weather && (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#52635D]">
                  <Thermometer className="h-3.5 w-3.5 text-[#0D9488]" />
                  Feels Like
                </div>
                <p className="mt-1 text-lg font-bold text-[#11382C]">
                  {metrics.weather.current.feelsLike}°C
                </p>
                {today && (
                  <p className="text-[10px] text-[#6A7B75]">
                    H {today.tempMax}° / L {today.tempMin}°
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#52635D]">
                  <Droplets className="h-3.5 w-3.5 text-[#0D9488]" />
                  Humidity
                </div>
                <p className="mt-1 text-lg font-bold text-[#11382C]">
                  {metrics.weather.current.humidity}%
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                  <div
                    className="h-full rounded-full bg-[#0D9488]"
                    style={{ width: `${metrics.weather.current.humidity}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#52635D]">
                  <Wind className="h-3.5 w-3.5 text-[#0D9488]" />
                  Wind Speed
                </div>
                <p className="mt-1 text-lg font-bold text-[#11382C]">
                  {metrics.weather.current.windSpeed}{' '}
                  <span className="text-xs font-medium text-[#6A7B75]">km/h</span>
                </p>
              </div>

              <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#52635D]">
                  <CloudRain className="h-3.5 w-3.5 text-[#0D9488]" />
                  Rain Chance
                </div>
                <p className="mt-1 text-lg font-bold text-[#11382C]">
                  {metrics.weather.current.precipProbability}%
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                  <div
                    className="h-full rounded-full bg-[#0284C7]"
                    style={{ width: `${metrics.weather.current.precipProbability}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#52635D]">
                  <Sunrise className="h-3.5 w-3.5 text-amber-500" />
                  Sunrise
                </div>
                <p className="mt-1 text-lg font-bold text-[#11382C]">
                  {formatClock(today?.sunrise)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#52635D]">
                  <Sunset className="h-3.5 w-3.5 text-orange-500" />
                  Sunset
                </div>
                <p className="mt-1 text-lg font-bold text-[#11382C]">
                  {formatClock(today?.sunset)}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <Link
        to={buildDestinationUrl(city)}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#11382C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D9488]"
      >
        Explore {city.name} Details
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function DualForecastChart({ city1, city2, daily1 = [], daily2 = [] }) {
  if (!daily1.length || !daily2.length) return null;

  const daysCount = Math.min(daily1.length, daily2.length);
  const allMax = [
    ...daily1.slice(0, daysCount).map((d) => d.tempMax),
    ...daily2.slice(0, daysCount).map((d) => d.tempMax),
  ];
  const minT = Math.min(...allMax) - 3;
  const maxT = Math.max(...allMax) + 3;
  const span = Math.max(maxT - minT, 1);

  const width = 680;
  const height = 190;
  const padX = 44;
  const padY = 26;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const getX = (i) => padX + (i / Math.max(daysCount - 1, 1)) * plotW;
  const getY = (t) => padY + ((maxT - t) / span) * plotH;

  const pts1 = daily1
    .slice(0, daysCount)
    .map((d, i) => `${getX(i)},${getY(d.tempMax)}`)
    .join(' ');
  const pts2 = daily2
    .slice(0, daysCount)
    .map((d, i) => `${getX(i)},${getY(d.tempMax)}`)
    .join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-48 w-full min-w-[500px]"
        role="img"
        aria-label={`7-day daily high comparison chart for ${city1.name} and ${city2.name}`}
      >
        {[0, 0.5, 1].map((r, i) => {
          const y = padY + r * plotH;
          return (
            <line
              key={i}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#E6E0D5"
              strokeDasharray="4 4"
            />
          );
        })}

        <polyline
          fill="none"
          stroke="#11382C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={pts1}
        />
        <polyline
          fill="none"
          stroke="#0D9488"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={pts2}
        />

        {daily1.slice(0, daysCount).map((d1, i) => {
          const d2 = daily2[i];
          const x = getX(i);
          const y1 = getY(d1.tempMax);
          const y2 = getY(d2.tempMax);
          const label =
            i === 0
              ? 'Today'
              : new Date(`${d1.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });

          return (
            <g key={d1.date}>
              <circle cx={x} cy={y1} r="4.5" fill="#11382C" stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={x}
                y={y1 <= y2 ? y1 - 9 : y1 + 15}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#11382C"
              >
                {d1.tempMax}°
              </text>

              <circle cx={x} cy={y2} r="4.5" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={x}
                y={y2 < y1 ? y2 - 9 : y2 + 15}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#0D9488"
              >
                {d2.tempMax}°
              </text>

              <text
                x={x}
                y={height - 4}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#6A7B75"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ComparePage() {
  const [searchParams] = useSearchParams();

  const initialCity1 = (() => {
    const name = searchParams.get('c1Name');
    const lat = parseFloat(searchParams.get('c1Lat'));
    const lon = parseFloat(searchParams.get('c1Lon'));
    if (name && Number.isFinite(lat) && Number.isFinite(lon)) {
      return {
        name,
        country: searchParams.get('c1Country') || '',
        region: searchParams.get('c1Region') || '',
        lat,
        lon,
      };
    }
    return POPULAR_DESTINATIONS[0]; // Goa
  })();

  const [city1, setCity1] = useState(initialCity1);
  const [city2, setCity2] = useState(
    initialCity1.name === 'Paris' ? POPULAR_DESTINATIONS[0] : POPULAR_DESTINATIONS[3]
  );
  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS_KM);

  const metrics1 = useCityMetrics(city1, radiusKm);
  const metrics2 = useCityMetrics(city2, radiusKm);

  const distanceBetweenKm = useMemo(() => {
    const d = haversineKm(Number(city1.lat), Number(city1.lon), Number(city2.lat), Number(city2.lon));
    return Number.isFinite(d) ? Math.round(d) : null;
  }, [city1, city2]);

  const insights = useMemo(() => {
    const items = [];
    const w1 = metrics1.weather?.current;
    const w2 = metrics2.weather?.current;

    if (w1 && w2) {
      if (w1.temperature !== w2.temperature) {
        const diff = Math.abs(w1.temperature - w2.temperature);
        const warmer = w1.temperature > w2.temperature ? city1.name : city2.name;
        items.push({
          title: 'Temperature',
          text: `${warmer} is ${diff}°C warmer right now (${Math.max(
            w1.temperature,
            w2.temperature
          )}°C vs ${Math.min(w1.temperature, w2.temperature)}°C).`,
        });
      } else {
        items.push({
          title: 'Temperature',
          text: `Both ${city1.name} and ${city2.name} are currently at ${w1.temperature}°C.`,
        });
      }

      if (w1.humidity !== w2.humidity) {
        const drier = w1.humidity < w2.humidity ? city1.name : city2.name;
        const diff = Math.abs(w1.humidity - w2.humidity);
        items.push({
          title: 'Humidity',
          text: `${drier} has ${diff}% lower relative humidity (${Math.min(
            w1.humidity,
            w2.humidity
          )}% vs ${Math.max(w1.humidity, w2.humidity)}%).`,
        });
      }

      if (w1.windSpeed !== w2.windSpeed) {
        const windier = w1.windSpeed > w2.windSpeed ? city1.name : city2.name;
        items.push({
          title: 'Wind',
          text: `${windier} is windier at ${Math.max(
            w1.windSpeed,
            w2.windSpeed
          )} km/h compared to ${Math.min(w1.windSpeed, w2.windSpeed)} km/h.`,
        });
      }

      const rain1 = Math.max(
        w1.precipProbability ?? 0,
        ...(metrics1.weather?.daily?.map((d) => d.precipProbability ?? 0) || [0])
      );
      const rain2 = Math.max(
        w2.precipProbability ?? 0,
        ...(metrics2.weather?.daily?.map((d) => d.precipProbability ?? 0) || [0])
      );
      if (rain1 !== rain2) {
        const rainier = rain1 > rain2 ? city1.name : city2.name;
        items.push({
          title: 'Rainfall Outlook',
          text: `${rainier} has a higher peak 7-day rain probability (${Math.max(
            rain1,
            rain2
          )}% vs ${Math.min(rain1, rain2)}%).`,
        });
      }
    }

    if (!metrics1.loadingPlaces && !metrics2.loadingPlaces && !metrics1.placesError && !metrics2.placesError) {
      const total1 = metrics1.attractions.length;
      const total2 = metrics2.attractions.length;
      if (total1 > 0 || total2 > 0) {
        if (total1 !== total2) {
          const leader = total1 > total2 ? city1.name : city2.name;
          items.push({
            title: `Nearby Attractions (${radiusKm} km)`,
            text: `${leader} has more discovered attractions within ${radiusKm} km (${Math.max(
              total1,
              total2
            )} vs ${Math.min(total1, total2)}).`,
          });
        }

        const beaches1 = metrics1.categoryCounts.Beaches || 0;
        const beaches2 = metrics2.categoryCounts.Beaches || 0;
        if (beaches1 !== beaches2 && (beaches1 > 0 || beaches2 > 0)) {
          const beachLeader = beaches1 > beaches2 ? city1.name : city2.name;
          items.push({
            title: 'Coastal & Beaches',
            text: `${beachLeader} offers more mapped beaches (${Math.max(
              beaches1,
              beaches2
            )} vs ${Math.min(beaches1, beaches2)}).`,
          });
        }

        const museums1 = metrics1.categoryCounts.Museums || 0;
        const museums2 = metrics2.categoryCounts.Museums || 0;
        if (museums1 !== museums2 && (museums1 > 0 || museums2 > 0)) {
          const museumLeader = museums1 > museums2 ? city1.name : city2.name;
          items.push({
            title: 'Museums & Culture',
            text: `${museumLeader} leads in museums within ${radiusKm} km (${Math.max(
              museums1,
              museums2
            )} vs ${Math.min(museums1, museums2)}).`,
          });
        }
      }
    }

    return items;
  }, [city1, city2, metrics1, metrics2, radiusKm]);

  const maxCategoryCount = useMemo(() => {
    let max = 1;
    for (const cat of ATTRACTION_CATEGORIES) {
      max = Math.max(
        max,
        metrics1.categoryCounts[cat] || 0,
        metrics2.categoryCounts[cat] || 0
      );
    }
    return max;
  }, [metrics1.categoryCounts, metrics2.categoryCounts]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      {/* Header + Radius Control */}
      <div className="rounded-3xl bg-gradient-to-br from-[#11382C] via-[#174A3A] to-[#0D9488] p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#A7F3D0]">
              <GitCompareArrows className="h-3.5 w-3.5" />
              Side-by-Side Travel Comparison Dashboard
            </span>
            <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
              Compare Two Destinations
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#D6E6DF] sm:text-base">
              Compare real-time Open-Meteo weather, 7-day forecasts, geographical coordinates,
              nearby attractions across 8 categories, and automated travel insights side-by-side.
            </p>
          </div>

          {/* Radius Selector */}
          <div className="flex flex-wrap items-center gap-1.5 self-start rounded-2xl border border-white/20 bg-white/10 p-1.5 backdrop-blur-sm lg:self-auto">
            <span className="inline-flex items-center gap-1 px-2 text-[11px] font-bold tracking-wider text-[#A7F3D0] uppercase">
              <Radar className="h-3.5 w-3.5" />
              Radius:
            </span>
            {RADIUS_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRadiusKm(r)}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                  radiusKm === r
                    ? 'bg-white text-[#11382C] shadow-xs'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1. Weather Comparison Cards + Search */}
      <section className="mt-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <CitySelectorCard
            label="City A"
            city={city1}
            onChangeCity={setCity1}
            metrics={metrics1}
            accentColor="#11382C"
          />
          <CitySelectorCard
            label="City B"
            city={city2}
            onChangeCity={setCity2}
            metrics={metrics2}
            accentColor="#0D9488"
          />
        </div>
      </section>

      {/* 2. Location Comparison */}
      <section className="mt-8 rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#11382C]">Location Comparison</h2>
            <p className="text-sm text-[#52635D]">
              Geographical coordinates, timezone, elevation, and distance between cities
            </p>
          </div>
          {distanceBetweenKm !== null && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0D9488]/30 bg-[#0D9488]/10 px-4 py-2 text-xs font-bold text-[#0F766E]">
              <Route className="h-4 w-4" />
              {distanceBetweenKm.toLocaleString()} km apart
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            { label: 'City A', city: city1, metrics: metrics1, border: 'border-[#11382C]/25' },
            { label: 'City B', city: city2, metrics: metrics2, border: 'border-[#0D9488]/35' },
          ].map(({ label, city, metrics, border }) => (
            <div
              key={label}
              className={`rounded-2xl border ${border} bg-[#FAF8F5] p-5`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#11382C]">{city.name}</h3>
                <span className="text-xs font-bold text-[#0D9488]">{label}</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                  <p className="flex items-center gap-1 font-semibold text-[#6A7B75]">
                    <Globe className="h-3.5 w-3.5 text-[#0D9488]" />
                    Country &amp; State
                  </p>
                  <p className="mt-1 font-bold text-[#11382C]">
                    {[city.region, city.country].filter(Boolean).join(', ') || '—'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                  <p className="flex items-center gap-1 font-semibold text-[#6A7B75]">
                    <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                    Coordinates
                  </p>
                  <p className="mt-1 font-bold text-[#11382C]">
                    {Number(city.lat).toFixed(4)}°, {Number(city.lon).toFixed(4)}°
                  </p>
                </div>

                <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                  <p className="flex items-center gap-1 font-semibold text-[#6A7B75]">
                    <Mountain className="h-3.5 w-3.5 text-[#0D9488]" />
                    Elevation
                  </p>
                  <p className="mt-1 font-bold text-[#11382C]">
                    {metrics.weather?.elevation != null
                      ? `${Math.round(metrics.weather.elevation)} m`
                      : 'Unavailable'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E4DDD2] bg-white p-3">
                  <p className="font-semibold text-[#6A7B75]">Time Zone</p>
                  <p className="mt-1 truncate font-bold text-[#11382C]">
                    {metrics.weather?.timezone || 'Unavailable'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Attractions Category Comparison */}
      <section className="mt-8 rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#11382C]">
              Attractions Comparison ({radiusKm} km Radius)
            </h2>
            <p className="text-sm text-[#52635D]">
              Total discovered sights and category breakdown across both destinations
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#11382C]">
              <span className="h-3 w-3 rounded-sm bg-[#11382C]" />
              {city1.name}: {metrics1.loadingPlaces ? '...' : metrics1.attractions.length}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#0D9488]">
              <span className="h-3 w-3 rounded-sm bg-[#0D9488]" />
              {city2.name}: {metrics2.loadingPlaces ? '...' : metrics2.attractions.length}
            </span>
          </div>
        </div>

        {(metrics1.loadingPlaces || metrics2.loadingPlaces) && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-2xl bg-[#F2EDE4]" />
            ))}
          </div>
        )}

        {!metrics1.loadingPlaces && !metrics2.loadingPlaces && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {ATTRACTION_CATEGORIES.map((cat) => {
              const c1 = metrics1.categoryCounts[cat] || 0;
              const c2 = metrics2.categoryCounts[cat] || 0;
              const style = CATEGORY_STYLE[cat];
              const w1 = Math.round((c1 / maxCategoryCount) * 100);
              const w2 = Math.round((c2 / maxCategoryCount) * 100);

              return (
                <div
                  key={cat}
                  className="rounded-2xl border border-[#ECE6DC] bg-[#FAF8F5] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#11382C]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: style.color }}
                      />
                      {cat}
                    </span>
                    <span className="text-xs font-semibold text-[#52635D]">
                      {c1} vs {c2}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-20 truncate text-[11px] font-semibold text-[#11382C]">
                        {city1.name}
                      </span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E8E2D7]">
                        <div
                          className="h-full rounded-full bg-[#11382C] transition-all duration-500"
                          style={{ width: `${c1 > 0 ? Math.max(w1, 6) : 0}%` }}
                        />
                      </div>
                      <span className="w-6 text-right text-xs font-bold text-[#11382C]">{c1}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-20 truncate text-[11px] font-semibold text-[#0F766E]">
                        {city2.name}
                      </span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E8E2D7]">
                        <div
                          className="h-full rounded-full bg-[#0D9488] transition-all duration-500"
                          style={{ width: `${c2 > 0 ? Math.max(w2, 6) : 0}%` }}
                        />
                      </div>
                      <span className="w-6 text-right text-xs font-bold text-[#0D9488]">{c2}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Top 5 Popular Attractions Side-by-Side */}
      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        {[
          { city: city1, metrics: metrics1, accent: '#11382C' },
          { city: city2, metrics: metrics2, accent: '#0D9488' },
          ].map(({ city, metrics, accent }, idx) => (
          <div
            key={`${city.name}-${idx}`}
            className="min-w-0 overflow-hidden rounded-3xl border border-[#E4DDD2] bg-white p-5 shadow-xs sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-bold text-[#11382C]">
                  Top 5 Attractions near {city.name}
                </h2>
                <p className="text-xs text-[#52635D]">
                  Closest highlights within {radiusKm} km
                </p>
              </div>
              <span
                className="shrink-0 rounded-full px-3 py-1 text-[11px] font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                {metrics.loadingPlaces ? '...' : `${metrics.attractions.length} total`}
              </span>
            </div>

            {metrics.loadingPlaces ? (
              <div className="mt-4 space-y-2.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-14 animate-pulse rounded-2xl bg-[#F2EDE4]" />
                ))}
              </div>
            ) : metrics.placesError ? (
              <div className="mt-4">
                <ErrorBanner message={metrics.placesError} />
              </div>
            ) : metrics.topAttractions.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-[#DDD5C8] bg-[#FAF8F5] p-6 text-center text-xs text-[#52635D]">
                No attractions returned within {radiusKm} km for {city.name}. Try a larger radius.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {metrics.topAttractions.map((item) => {
                  const style =
                    CATEGORY_STYLE[item.category] || CATEGORY_STYLE['Tourist Attractions'];
                  return (
                    <li
                      key={item.id}
                      className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[#ECE6DC] bg-[#FAF8F5] px-4 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#11382C]">{item.name}</p>
                        <span
                          className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${style.bg} ${style.text} ${style.border}`}
                        >
                          {item.category}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#0D9488] border border-[#E4DDD2]">
                        {item.distanceKm} km
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </section>

      {/* 5. 7-Day Weather Forecast Comparison */}
      {!metrics1.loadingWeather &&
        !metrics2.loadingWeather &&
        metrics1.weather?.daily?.length > 0 &&
        metrics2.weather?.daily?.length > 0 && (
          <section className="mt-8 min-w-0 overflow-hidden rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#11382C]">
                  7-Day Weather Forecast Comparison
                </h2>
                <p className="text-sm text-[#52635D]">
                  Daily high temperature trend and day-by-day conditions
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#11382C]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#11382C]" />
                  {city1.name}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#0D9488]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0D9488]" />
                  {city2.name}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <DualForecastChart
                city1={city1}
                city2={city2}
                daily1={metrics1.weather.daily}
                daily2={metrics2.weather.daily}
              />
            </div>

            <div className="mt-6 space-y-2.5">
              {metrics1.weather.daily.slice(0, 7).map((d1, idx) => {
                const d2 = metrics2.weather.daily[idx];
                if (!d2) return null;
                const info1 = getWeatherInfo(d1.weatherCode, 1);
                const info2 = getWeatherInfo(d2.weatherCode, 1);

                return (
                  <div
                    key={d1.date}
                    className="grid items-center gap-3 rounded-2xl border border-[#EFEAE0] bg-[#FAF8F5] p-3.5 md:grid-cols-7"
                  >
                    <div className="text-xs font-bold text-[#11382C] md:col-span-1">
                      {formatDayShort(d1.date, idx)}
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-[#E6E0D5] md:col-span-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <WeatherIcon code={d1.weatherCode} className="h-5 w-5 shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#11382C]">{city1.name}</p>
                          <p className="truncate text-[11px] text-[#52635D]">{info1.label}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-[#11382C]">
                          {d1.tempMax}° / {d1.tempMin}°C
                        </p>
                        <p className="text-[10px] font-semibold text-[#0D9488]">
                          {d1.precipProbability}% rain
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-[#E6E0D5] md:col-span-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <WeatherIcon code={d2.weatherCode} className="h-5 w-5 shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#0F766E]">{city2.name}</p>
                          <p className="truncate text-[11px] text-[#52635D]">{info2.label}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-[#11382C]">
                          {d2.tempMax}° / {d2.tempMin}°C
                        </p>
                        <p className="text-[10px] font-semibold text-[#0D9488]">
                          {d2.precipProbability}% rain
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

      {/* 6. Comparison Insights */}
      {insights.length > 0 && (
        <section className="mt-8 rounded-3xl border border-[#E4DDD2] bg-gradient-to-br from-[#F2EDE4]/90 to-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#11382C] text-[#5EEAD4]">
              <Lightbulb className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#11382C]">
                Comparison Insights
              </h2>
              <p className="text-xs text-[#52635D]">
                Automatic highlights derived directly from live weather and attraction data
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {insights.map((insight, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E4DDD2] bg-white p-4 shadow-2xs"
              >
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0D9488] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  {insight.title}
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#1A2421]">
                  {insight.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
