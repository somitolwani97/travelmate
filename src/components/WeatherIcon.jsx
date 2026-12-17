import {
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  Snowflake,
  CloudLightning,
} from 'lucide-react';
import { getWeatherInfo } from '../services/openMeteo';

export default function WeatherIcon({ code, isDay = 1, className = 'h-6 w-6' }) {
  const { icon } = getWeatherInfo(code, isDay);

  switch (icon) {
    case 'sun':
      return <Sun className={`${className} text-amber-500`} />;
    case 'moon':
      return <Moon className={`${className} text-indigo-300`} />;
    case 'sun-cloud':
    case 'cloud-sun':
      return <CloudSun className={`${className} text-amber-500`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} />;
    case 'rain':
      return <CloudRain className={`${className} text-blue-500`} />;
    case 'snow':
      return <Snowflake className={`${className} text-cyan-500`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-500`} />;
    case 'cloud':
    default:
      return <Cloud className={`${className} text-slate-500`} />;
  }
}
