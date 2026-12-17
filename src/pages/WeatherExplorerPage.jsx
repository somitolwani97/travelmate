import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CloudRain,
  Clock,
  Droplets,
  MapPin,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import SearchBar from '../components/SearchBar';
import WeatherIcon from '../components/WeatherIcon';
import { LoadingSpinner } from '../components/LoadingState';
import ErrorBanner from '../components/ErrorBanner';
import { fetchWeatherForecast, getWeatherInfo } from '../services/openMeteo';
import { searchDestinations } from '../services/nominatim';
import { POPULAR_DESTINATIONS } from '../data/popularDestinations';
import {
  addRecentWeatherCity,
  buildDestinationUrl,
  getRecentWeatherCities,
} from '../utils/storage';

function formatDay(dateStr, idx) {
  if (idx === 0) return 'Today';
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(isoString) {
  if (!isoString || !isoString.includes('T')) return '—';
  return isoString.split('T')[1].slice(0, 5);
}

function TemperatureTrendChart({ daily = [] }) {
  if (!daily.length) return null;

  const temps = daily.flatMap((d) => [d.tempMax, d.tempMin]);
  const minT = Math.min(...temps) - 2;
  const maxT = Math.max(...temps) + 2;
  const span = Math.max(maxT - minT, 1);

  const width = 680;
  const height = 185;
  const padX = 44;
  const padY = 26;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const getX = (i) => padX + (i / Math.max(daily.length - 1, 1)) * plotW;
  const getY = (t) => padY + ((maxT - t) / span) * plotH;

  const highPoints = daily.map((d, i) => `${getX(i)},${getY(d.tempMax)}`).join(' ');
  const lowPoints = daily.map((d, i) => `${getX(i)},${getY(d.tempMin)}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-44 w-full min-w-[480px]"
        role="img"
        aria-label="7-day high and low temperature trend chart"
      >
        {[0, 0.5, 1].map((ratio, idx) => {
          const y = padY + ratio * plotH;
          return (
            <line
              key={idx}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#E5DFD5"
              strokeDasharray="4 4"
            />
          );
        })}

        <polyline
          fill="none"
          stroke="#0D9488"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={highPoints}
        />
        <polyline
          fill="none"
          stroke="#11382C"
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeDasharray="5 4"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={lowPoints}
        />

        {daily.map((d, i) => {
          const x = getX(i);
          const yHigh = getY(d.tempMax);
          const yLow = getY(d.tempMin);
          const dayShort =
            i === 0
              ? 'Today'
              : new Date(`${d.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });

          return (
            <g key={d.date}>
              <circle cx={x} cy={yHigh} r="4.5" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={x}
                y={yHigh - 10}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#11382C"
              >
                {d.tempMax}°
              </text>

              <circle cx={x} cy={yLow} r="3.5" fill="#64748B" stroke="#FFFFFF" strokeWidth="1.5" />
              <text
                x={x}
                y={yLow + 15}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#52635D"
              >
                {d.tempMin}°
              </text>

              <text
                x={x}
                y={height - 4}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#6A7B75"
              >
                {dayShort}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function RainProbabilityChart({ daily = [] }) {
  if (!daily.length) return null;

  return (
    <div className="grid grid-cols-7 items-end gap-2 pt-4 h-44">
      {daily.map((d, i) => {
        const pct = Math.max(0, Math.min(100, d.precipProbability ?? 0));
        const dayShort =
          i === 0
            ? 'Today'
            : new Date(`${d.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });
        return (
          <div key={d.date} className="flex h-full flex-col items-center justify-end gap-1.5">
            <span className="text-[11px] font-bold text-[#0F766E]">{pct}%</span>
            <div className="flex h-28 w-full max-w-[36px] items-end overflow-hidden rounded-xl bg-[#F2EDE4] p-1">
              <div
                className="w-full rounded-lg bg-gradient-to-t from-[#0D9488] to-[#5EEAD4] transition-all duration-500"
                style={{ height: `${Math.max(pct, 6)}%` }}
              />
            </div>
            <span className="text-[10px] font-semibold text-[#6A7B75]">{dayShort}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function WeatherExplorerPage() {
  const [searchParams] = useSearchParams();

  const initialCity = (() => {
    const paramLat = parseFloat(searchParams.get('lat'));
    const paramLon = parseFloat(searchParams.get('lon'));
    const paramName = searchParams.get('name');
    if (paramName && Number.isFinite(paramLat) && Number.isFinite(paramLon)) {
      return {
        name: paramName,
        country: searchParams.get('country') || '',
        lat: paramLat,
        lon: paramLon,
      };
    }
    const recent = getRecentWeatherCities();
    if (recent.length > 0) return recent[0];
    const goa = POPULAR_DESTINATIONS[0];
    return { name: goa.name, country: goa.country, lat: goa.lat, lon: goa.lon };
  })();

  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [recentCities, setRecentCities] = useState(() => getRecentWeatherCities());
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchingCity, setSearchingCity] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedCity) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetchWeatherForecast(selectedCity.lat, selectedCity.lon, { signal: controller.signal })
      .then((data) => {
        setWeather(data);
        const updatedRecent = addRecentWeatherCity(selectedCity);
        setRecentCities(updatedRecent);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load weather for this city.');
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [selectedCity]);

  const handleSelectPlace = (place) => {
    setSelectedCity({
      name: place.name,
      country: place.country || '',
      region: place.region || '',
      lat: place.lat,
      lon: place.lon,
    });
  };

  const handleSearchSubmit = async (query) => {
    setSearchingCity(true);
    setError('');
    try {
      const matches = await searchDestinations(query, { limit: 1 });
      if (!matches.length) {
        setError(`No city found matching "${query}". Try another spelling.`);
      } else {
        handleSelectPlace(matches[0]);
      }
    } catch (err) {
      setError(err.message || 'City lookup failed.');
    } finally {
      setSearchingCity(false);
    }
  };

  const clearRecent = () => {
    try {
      localStorage.removeItem('travelmate_recent_weather_v1');
    } catch {
      // ignore
    }
    setRecentCities([]);
  };

  const currentInfo = weather
    ? getWeatherInfo(weather.current.weatherCode, weather.current.isDay)
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      {/* Header & Search */}
      <div className="rounded-3xl border border-[#E4DDD2] bg-gradient-to-br from-[#11382C] via-[#154436] to-[#0D9488] p-7 text-white shadow-lg sm:p-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#A7F3D0]">
            Real-time Open-Meteo Forecasts
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">Weather Explorer</h1>
          <p className="mt-2 text-sm text-[#D6E6DF] sm:text-base">
            Check live temperature, feels-like conditions, humidity, wind, rain probability,
            daylight hours, and 7-day charts for any city worldwide.
          </p>

          <div className="mt-6">
            <SearchBar
              variant="hero"
              placeholder="Search any city for weather (e.g. Mumbai, London, Reykjavik)..."
              buttonLabel={searchingCity ? 'Finding...' : 'Get Weather'}
              onSubmitSearch={handleSearchSubmit}
              onSelectPlace={handleSelectPlace}
            />
          </div>

          {/* Recently Searched Cities */}
          {recentCities.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#CBE4DA]">
                <Clock className="h-3.5 w-3.5" />
                Recent:
              </span>
              {recentCities.map((city) => {
                const isActive =
                  city.name.toLowerCase() === selectedCity.name.toLowerCase() &&
                  Math.abs(city.lat - selectedCity.lat) < 0.05;
                return (
                  <button
                    key={`${city.name}-${city.lat}`}
                    type="button"
                    onClick={() => handleSelectPlace(city)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-white text-[#11382C]'
                        : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {city.name}
                    {city.country ? `, ${city.country}` : ''}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={clearRecent}
                className="ml-1 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-[#BFE0D4] hover:bg-white/10 hover:text-white"
                title="Clear recent searches"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Weather Content */}
      <div className="mt-8">
        {error && (
          <div className="mb-6">
            <ErrorBanner
              title="Weather lookup issue"
              message={error}
              onRetry={() => setSelectedCity({ ...selectedCity })}
            />
          </div>
        )}

        {loading && <LoadingSpinner label={`Loading forecast for ${selectedCity.name}...`} />}

        {!loading && weather && (
          <div className="space-y-8">
            {/* Hero Current Weather Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="flex flex-col justify-between rounded-3xl border border-[#E4DDD2] bg-white p-7 shadow-xs lg:col-span-2 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0D9488] uppercase">
                      <MapPin className="h-3.5 w-3.5" />
                      {[selectedCity.region, selectedCity.country].filter(Boolean).join(', ') ||
                        'Global Location'}
                    </p>
                    <h2 className="font-display mt-1 text-3xl font-bold text-[#11382C] sm:text-4xl">
                      {selectedCity.name}
                    </h2>
                    <p className="mt-1 text-xs text-[#6A7B75]">
                      Timezone: {weather.timezone} &bull; Coords:{' '}
                      {Number(selectedCity.lat).toFixed(2)}°, {Number(selectedCity.lon).toFixed(2)}°
                    </p>
                    <Link
                      to={buildDestinationUrl(selectedCity)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:underline"
                    >
                      Explore attractions &amp; map for {selectedCity.name}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="flex items-center gap-4 rounded-2xl border border-[#ECE6DC] bg-[#FAF8F5] px-5 py-3">
                    <WeatherIcon
                      code={weather.current.weatherCode}
                      isDay={weather.current.isDay}
                      className="h-12 w-12"
                    />
                    <div>
                      <p className="text-4xl font-bold tracking-tight text-[#11382C]">
                        {weather.current.temperature}°C
                      </p>
                      <p className="text-xs font-semibold text-[#52635D]">{currentInfo?.label}</p>
                    </div>
                  </div>
                </div>

                {/* Key Metrics */}
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F5] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#52635D]">
                      <Thermometer className="h-4 w-4 text-[#0D9488]" />
                      Feels Like
                    </div>
                    <p className="mt-2 text-2xl font-bold text-[#11382C]">
                      {weather.current.feelsLike}°C
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F5] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#52635D]">
                      <Droplets className="h-4 w-4 text-[#0D9488]" />
                      Humidity
                    </div>
                    <p className="mt-2 text-2xl font-bold text-[#11382C]">
                      {weather.current.humidity}%
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F5] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#52635D]">
                      <Wind className="h-4 w-4 text-[#0D9488]" />
                      Wind Speed
                    </div>
                    <p className="mt-2 text-2xl font-bold text-[#11382C]">
                      {weather.current.windSpeed}{' '}
                      <span className="text-sm font-medium text-[#6A7B75]">km/h</span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F5] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#52635D]">
                      <CloudRain className="h-4 w-4 text-[#0D9488]" />
                      Rain Chance
                    </div>
                    <p className="mt-2 text-2xl font-bold text-[#11382C]">
                      {weather.current.precipProbability}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Daylight & Quick Compare Card */}
              <div className="flex flex-col justify-between rounded-3xl bg-[#11382C] p-7 text-white shadow-sm">
                <div>
                  <h3 className="font-display text-xl font-bold">Today&apos;s Summary</h3>
                  <p className="mt-1 text-xs text-[#B9CAC3]">
                    Daily range and daylight hours in local time
                  </p>

                  {weather.daily[0] && (
                    <div className="mt-6 space-y-4">
                      <div className="flex items-center justify-between rounded-2xl bg-white/10 p-4">
                        <span className="text-xs font-medium text-[#CBE4DA]">High / Low</span>
                        <span className="text-lg font-bold">
                          {weather.daily[0].tempMax}° / {weather.daily[0].tempMin}°C
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-white/10 p-3.5">
                          <div className="flex items-center gap-1.5 text-xs text-[#A7F3D0]">
                            <Sunrise className="h-4 w-4" />
                            Sunrise
                          </div>
                          <p className="mt-1.5 text-base font-bold">
                            {formatTime(weather.daily[0].sunrise)}
                          </p>
                        </div>
                        <div className="rounded-2xl bg-white/10 p-3.5">
                          <div className="flex items-center gap-1.5 text-xs text-[#A7F3D0]">
                            <Sunset className="h-4 w-4" />
                            Sunset
                          </div>
                          <p className="mt-1.5 text-base font-bold">
                            {formatTime(weather.daily[0].sunset)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 border-t border-white/15 pt-4">
                  <p className="text-[11px] font-semibold tracking-wider text-[#99D5C9] uppercase">
                    Quick Switch Popular Cities
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {POPULAR_DESTINATIONS.slice(0, 5).map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => handleSelectPlace(city)}
                        className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white transition hover:bg-white hover:text-[#11382C]"
                      >
                        {city.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Dual Weather Charts */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs lg:col-span-2 sm:p-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#11382C]">
                      7-Day Temperature Trend
                    </h3>
                    <p className="text-sm text-[#52635D]">
                      Daily maximum and minimum temperatures (°C)
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-[#0D9488]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0D9488]" />
                      Daily High
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#52635D]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#64748B]" />
                      Daily Low
                    </span>
                  </div>
                </div>

                <TemperatureTrendChart daily={weather.daily} />
              </div>

              <div className="rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs sm:p-8">
                <h3 className="font-display text-2xl font-bold text-[#11382C]">
                  Rain Probability
                </h3>
                <p className="text-sm text-[#52635D]">7-day precipitation likelihood (%)</p>
                <RainProbabilityChart daily={weather.daily} />
              </div>
            </div>

            {/* 7-Day Detailed Cards */}
            <div className="rounded-3xl border border-[#E4DDD2] bg-white p-6 shadow-xs sm:p-8">
              <h3 className="font-display text-2xl font-bold text-[#11382C]">
                7-Day Daily Breakdown
              </h3>
              <div className="mt-5 divide-y divide-[#F2EDE4]">
                {weather.daily.map((day, idx) => {
                  const info = getWeatherInfo(day.weatherCode, 1);
                  return (
                    <div
                      key={day.date}
                      className="grid grid-cols-2 items-center gap-4 py-4 sm:grid-cols-5"
                    >
                      <div className="font-semibold text-[#11382C]">{formatDay(day.date, idx)}</div>

                      <div className="flex items-center gap-2.5">
                        <WeatherIcon code={day.weatherCode} className="h-6 w-6 shrink-0" />
                        <span className="text-sm text-[#43544E]">{info.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]">
                        <CloudRain className="h-4 w-4" />
                        {day.precipProbability}% rain
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#52635D]">
                        <Wind className="h-4 w-4 text-[#6A7B75]" />
                        {day.windSpeedMax} km/h
                      </div>

                      <div className="flex items-center justify-end gap-2 text-right">
                        <span className="text-sm font-bold text-[#11382C]">{day.tempMax}°C</span>
                        <span className="text-xs text-[#7A8B85]">/ {day.tempMin}°C</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
