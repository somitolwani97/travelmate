import { Link } from 'react-router-dom';
import { Compass, Globe, CloudSun, Heart, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#E4DDD2] bg-[#11382C] text-[#E6ECE9]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488] text-white">
                <Compass className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight">TravelMate</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#B9CAC3]">
              A smart travel explorer built to discover global destinations, inspect real-time
              7-day weather forecasts, browse interactive maps with nearby sights, and curate your
              personal travel wishlist.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs text-[#9AB5AA]">
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
                React + Vite
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
                Tailwind CSS
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
                Leaflet Maps
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
                Open-Meteo &amp; Nominatim
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#5EEAD4] uppercase">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1.5 transition hover:text-white"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#5EEAD4]" />
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link
                  to="/weather"
                  className="inline-flex items-center gap-1.5 transition hover:text-white"
                >
                  <CloudSun className="h-3.5 w-3.5 text-[#5EEAD4]" />
                  Weather Explorer
                </Link>
              </li>
              <li>
                <Link to="/compare" className="transition hover:text-white">
                  Compare Cities
                </Link>
              </li>
              <li>
                <Link
                  to="/favourites"
                  className="inline-flex items-center gap-1.5 transition hover:text-white"
                >
                  <Heart className="h-3.5 w-3.5 text-[#5EEAD4]" />
                  My Favourites
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  About Project
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#5EEAD4] uppercase">
              Live Data Sources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B9CAC3]">
              <li className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" />
                Nominatim Geocoding
              </li>
              <li className="flex items-center gap-2">
                <CloudSun className="h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" />
                Open-Meteo Forecasts
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" />
                Geoapify, ArcGIS Places &amp; OSM
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9AB5AA] sm:flex-row sm:items-center">
          <p>TravelMate — Smart Travel Explorer. College Web Development Project.</p>
          <p>Map tiles &copy; OpenStreetMap contributors &bull; Weather by Open-Meteo</p>
        </div>
      </div>
    </footer>
  );
}
