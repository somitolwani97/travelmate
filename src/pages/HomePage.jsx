import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  CloudSun,
  Map,
  Sparkles,
  ArrowRight,
  Heart,
  Navigation,
  ThermometerSun,
} from 'lucide-react';
import SearchBar from '../components/SearchBar';
import DestinationCard from '../components/DestinationCard';
import { HERO_IMAGE, POPULAR_DESTINATIONS } from '../data/popularDestinations';
import { buildDestinationUrl } from '../utils/storage';

const FEATURED_HOME = POPULAR_DESTINATIONS.slice(0, 6);
const QUICK_CHIPS = ['Goa', 'Manali', 'Mumbai', 'Paris', 'Tokyo'];

export default function HomePage() {
  const navigate = useNavigate();

  const handleHeroSearch = (query) => {
    navigate(`/explore?q=${encodeURIComponent(query)}`);
  };

  const handleSelectSuggestion = (place) => {
    navigate(buildDestinationUrl(place));
  };

  return (
    <div className="animate-fade-up">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#11382C]">
        <img
          src={HERO_IMAGE}
          alt="Scenic mountain lake and coastal valley at golden hour"
          className="absolute inset-0 h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C2920]/60 via-[#11382C]/40 to-[#0C2920]/75" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#A7F3D0] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Real-time maps, 7-day forecasts &amp; global discovery
            </div>

            <h1 className="font-display mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover Your Next Adventure
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#DCE7E2] sm:text-lg">
              Explore cities across the globe with live Open-Meteo weather forecasts, interactive
              OpenStreetMap views, nearby attractions, and your personal travel wishlist.
            </p>

            <div className="mx-auto mt-9 max-w-2xl">
              <SearchBar
                variant="hero"
                placeholder="Search any city or destination (e.g. Goa, Tokyo, Lisbon)..."
                buttonLabel="Explore"
                onSubmitSearch={handleHeroSearch}
                onSelectPlace={handleSelectSuggestion}
              />

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#D1E0D9]">
                <span className="font-medium text-white/80">Popular searches:</span>
                {QUICK_CHIPS.map((city) => {
                  const matched = POPULAR_DESTINATIONS.find((d) => d.name === city);
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() =>
                        matched
                          ? navigate(buildDestinationUrl(matched))
                          : handleHeroSearch(city)
                      }
                      className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-medium text-white backdrop-blur-sm transition hover:bg-white hover:text-[#11382C]"
                    >
                      {city}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold tracking-widest text-[#0D9488] uppercase">
              Curated Highlights
            </span>
            <h2 className="font-display mt-1.5 text-3xl font-bold text-[#11382C] sm:text-4xl">
              Popular Destinations
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#52635D] sm:text-base">
              Start with iconic coastal escapes, Himalayan valleys, and vibrant global capitals.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#D8CFC2] bg-white px-5 py-2.5 text-sm font-semibold text-[#11382C] shadow-xs transition hover:border-[#0D9488] hover:text-[#0D9488] sm:self-auto"
          >
            View all destinations
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_HOME.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* Short Introduction & Feature Pillars */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E4DDD2] bg-[#F2EDE4]/70 p-7 sm:p-10 lg:p-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-widest text-[#0D9488] uppercase">
              Why TravelMate
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#11382C]">
              Everything you need to research a trip in one place
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4F5F59] sm:text-base">
              Instead of juggling separate tabs for maps, climate forecasts, and sightseeing ideas,
              TravelMate brings live geocoding, weather intelligence, and local landmarks together in
              a fast, distraction-free interface.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {/* Destination Discovery */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E4DDD2] bg-white p-6 shadow-xs">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#11382C] text-white">
                  <Compass className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#11382C]">Destination Discovery</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52635D]">
                  Search any city or country worldwide via Nominatim, filter by travel style, and
                  save top picks to your LocalStorage wishlist.
                </p>
              </div>
              <Link
                to="/explore"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]"
              >
                Start exploring
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Weather Exploration */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E4DDD2] bg-white p-6 shadow-xs">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0D9488] text-white">
                  <CloudSun className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#11382C]">Weather Exploration</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52635D]">
                  Check real-time temperatures, feels-like conditions, humidity, wind, and 7-day
                  daily forecasts powered directly by Open-Meteo.
                </p>
              </div>
              <Link
                to="/weather"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]"
              >
                Open Weather Explorer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Interactive Maps */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E4DDD2] bg-white p-6 shadow-xs">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B4D3E] text-white">
                  <Map className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#11382C]">
                  Interactive Maps &amp; Sights
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52635D]">
                  Inspect exact coordinates on Leaflet OpenStreetMap views alongside nearby museums,
                  beaches, parks, and monuments within a 5–100 km radius.
                </p>
              </div>
              <Link
                to={buildDestinationUrl(POPULAR_DESTINATIONS[3])}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]"
              >
                Preview Paris map
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Deep-Dive Split Sections */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#11382C] via-[#174839] to-[#0D9488] p-8 text-white shadow-xl sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#A7F3D0]">
              <ThermometerSun className="h-3.5 w-3.5" />
              Live Climate Snapshots
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold sm:text-3xl">
              Plan around real 7-day forecasts before you pack
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#D8E7E1]">
              Compare daily highs, lows, precipitation probability, and wind speed across any city
              worldwide, and keep your recently checked places one click away.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                <p className="text-xs text-[#A7F3D0]">Forecast</p>
                <p className="mt-1 text-lg font-bold">7 Days</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                <p className="text-xs text-[#A7F3D0]">Metrics</p>
                <p className="mt-1 text-lg font-bold">Live</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                <p className="text-xs text-[#A7F3D0]">API Key</p>
                <p className="mt-1 text-lg font-bold">Free</p>
              </div>
            </div>
            <Link
              to="/weather"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#11382C] transition hover:bg-[#FAF8F5]"
            >
              Check city weather
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-3xl border border-[#E4DDD2] bg-white p-8 shadow-sm sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0D9488]/10 px-3 py-1 text-xs font-semibold text-[#0D9488]">
              <Navigation className="h-3.5 w-3.5" />
              Wishlist &amp; Local Maps
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold text-[#11382C] sm:text-3xl">
              Bookmark places you love and map every attraction
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#52635D]">
              Every destination page plots museums, parks, and historic landmarks directly onto an
              interactive Leaflet map. Save your favourite spots to LocalStorage so your shortlist
              stays ready whenever you return.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/favourites"
                className="inline-flex items-center gap-2 rounded-full bg-[#11382C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D9488]"
              >
                <Heart className="h-4 w-4" />
                View My Favourites
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC2] bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#11382C] transition hover:border-[#0D9488]"
              >
                About TravelMate
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
