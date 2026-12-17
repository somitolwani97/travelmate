const weatherCache = new Map();

export function getWeatherInfo(code, isDay = 1) {
  const map = {
    0: { label: 'Clear Sky', icon: isDay ? 'sun' : 'moon', tone: 'amber' },
    1: { label: 'Mainly Clear', icon: isDay ? 'sun-cloud' : 'moon', tone: 'amber' },
    2: { label: 'Partly Cloudy', icon: 'cloud-sun', tone: 'teal' },
    3: { label: 'Overcast', icon: 'cloud', tone: 'slate' },
    45: { label: 'Foggy', icon: 'fog', tone: 'slate' },
    48: { label: 'Rime Fog', icon: 'fog', tone: 'slate' },
    51: { label: 'Light Drizzle', icon: 'drizzle', tone: 'sky' },
    53: { label: 'Moderate Drizzle', icon: 'drizzle', tone: 'sky' },
    55: { label: 'Dense Drizzle', icon: 'drizzle', tone: 'sky' },
    61: { label: 'Light Rain', icon: 'rain', tone: 'blue' },
    63: { label: 'Moderate Rain', icon: 'rain', tone: 'blue' },
    65: { label: 'Heavy Rain', icon: 'rain', tone: 'blue' },
    66: { label: 'Freezing Rain', icon: 'rain', tone: 'cyan' },
    67: { label: 'Heavy Freezing Rain', icon: 'rain', tone: 'cyan' },
    71: { label: 'Light Snow', icon: 'snow', tone: 'cyan' },
    73: { label: 'Moderate Snow', icon: 'snow', tone: 'cyan' },
    75: { label: 'Heavy Snow', icon: 'snow', tone: 'cyan' },
    77: { label: 'Snow Grains', icon: 'snow', tone: 'cyan' },
    80: { label: 'Rain Showers', icon: 'rain', tone: 'blue' },
    81: { label: 'Moderate Showers', icon: 'rain', tone: 'blue' },
    82: { label: 'Violent Showers', icon: 'rain', tone: 'indigo' },
    85: { label: 'Snow Showers', icon: 'snow', tone: 'cyan' },
    86: { label: 'Heavy Snow Showers', icon: 'snow', tone: 'cyan' },
    95: { label: 'Thunderstorm', icon: 'storm', tone: 'indigo' },
    96: { label: 'Storm with Hail', icon: 'storm', tone: 'indigo' },
    99: { label: 'Severe Thunderstorm', icon: 'storm', tone: 'indigo' },
  };
  return map[code] || { label: 'Fair Weather', icon: 'cloud-sun', tone: 'teal' };
}

export async function fetchWeatherForecast(lat, lon, { signal } = {}) {
  const nLat = Number(lat);
  const nLon = Number(lon);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLon)) {
    throw new Error('Invalid coordinates for weather lookup.');
  }

  const cacheKey = `${nLat.toFixed(2)},${nLon.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
    return cached.data;
  }

  const params = new URLSearchParams({
    latitude: String(nLat),
    longitude: String(nLon),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
    hourly: 'precipitation_probability',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset',
    timezone: 'auto',
    forecast_days: '7',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('Unable to retrieve weather forecast right now.');
  }

  const raw = await response.json();
  if (!raw.current || !raw.daily) {
    throw new Error('Unexpected weather response format.');
  }

  // Match current hour precipitation probability
  let currentPrecipProb = raw.daily?.precipitation_probability_max?.[0] ?? 0;
  if (raw.hourly?.time && raw.hourly?.precipitation_probability && raw.current?.time) {
    const currentHourPrefix = raw.current.time.slice(0, 13);
    const idx = raw.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
    if (idx !== -1 && raw.hourly.precipitation_probability[idx] != null) {
      currentPrecipProb = raw.hourly.precipitation_probability[idx];
    }
  }

  const daily = (raw.daily.time || []).map((date, idx) => ({
    date,
    weatherCode: raw.daily.weather_code?.[idx] ?? 0,
    tempMax: Math.round(raw.daily.temperature_2m_max?.[idx] ?? 0),
    tempMin: Math.round(raw.daily.temperature_2m_min?.[idx] ?? 0),
    precipProbability: raw.daily.precipitation_probability_max?.[idx] ?? 0,
    windSpeedMax: Math.round(raw.daily.wind_speed_10m_max?.[idx] ?? 0),
    sunrise: raw.daily.sunrise?.[idx] || '',
    sunset: raw.daily.sunset?.[idx] || '',
  }));

  const normalized = {
    timezone: raw.timezone || 'UTC',
    elevation: raw.elevation,
    current: {
      temperature: Math.round(raw.current.temperature_2m),
      feelsLike: Math.round(raw.current.apparent_temperature),
      humidity: Math.round(raw.current.relative_humidity_2m),
      windSpeed: Math.round(raw.current.wind_speed_10m),
      weatherCode: raw.current.weather_code,
      isDay: raw.current.is_day ?? 1,
      precipitation: raw.current.precipitation ?? 0,
      precipProbability: currentPrecipProb,
      time: raw.current.time,
    },
    daily,
  };

  weatherCache.set(cacheKey, { timestamp: Date.now(), data: normalized });
  return normalized;
}
