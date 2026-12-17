import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, Compass, Filter, Globe, MapPinOff, Sparkles, X } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import DestinationCard from '../components/DestinationCard';
import { CardGridSkeleton } from '../components/LoadingState';
import ErrorBanner from '../components/ErrorBanner';
import { POPULAR_DESTINATIONS } from '../data/popularDestinations';
import { searchDestinations } from '../services/nominatim';
import {
  buildDestinationUrl,
  clearRecentLocations,
  getRecentLocations,
} from '../utils/storage';

const CATEGORIES = [
  'All',
  'Beach & Coast',
  'Mountains & Nature',
  'City & Culture',
  'Heritage & Art',
  'Island & Coast',
];

export default function ExplorePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [recentLocations, setRecentLocations] = useState(() => getRecentLocations());

  useEffect(() => {
    const trimmed = urlQuery.trim();
    if (!trimmed) {
      setResults([]);
      setError('');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');
    setSelectedCategory('All');
    setSelectedCountry('All');

    searchDestinations(trimmed, { limit: 12, signal: controller.signal })
      .then((data) => {
        setResults(data);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to search destinations. Please try again.');
        }
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [urlQuery]);

  const isSearching = Boolean(urlQuery.trim());
  const sourceList = isSearching ? results : POPULAR_DESTINATIONS;

  const availableCountries = useMemo(() => {
    const set = new Set(sourceList.map((d) => d.country).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [sourceList]);

  const filteredList = useMemo(() => {
    return sourceList.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const countryMatch = selectedCountry === 'All' || item.country === selectedCountry;
      return catMatch && countryMatch;
    });
  }, [sourceList, selectedCategory, selectedCountry]);

  const handleSearchSubmit = (query) => {
    setSearchParams({ q: query });
  };

  const handleDirectPlaceSelect = (place) => {
    navigate(buildDestinationUrl(place));
  };

  const handleReset = () => {
    setSearchParams({});
    setSelectedCategory('All');
    setSelectedCountry('All');
  };

  const handleClearRecent = () => {
    setRecentLocations(clearRecentLocations());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      {/* Header & Search */}
      <div className="rounded-3xl border border-[#E4DDD2] bg-gradient-to-br from-[#11382C] via-[#174A3A] to-[#0D9488] p-7 text-white shadow-lg sm:p-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#A7F3D0]">
            <Globe className="h-3.5 w-3.5" />
            Live Nominatim Geocoding Search
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
            Explore Global Destinations
          </h1>
          <p className="mt-2 text-sm text-[#D6E6DF] sm:text-base">
            Search any city, region, or country worldwide — jump directly to details or browse
            filtered search results.
          </p>

          <div className="mt-6">
            <SearchBar
              variant="hero"
              initialValue={urlQuery}
              enableSuggestions={true}
              placeholder="Search cities or countries (e.g. Kyoto, Switzerland, Jaipur, Barcelona)..."
              buttonLabel="Find Places"
              onSubmitSearch={handleSearchSubmit}
              onSelectPlace={handleDirectPlaceSelect}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#BFE0D4]">Popular:</span>
            {['Goa', 'Manali', 'Paris', 'Tokyo', 'Barcelona', 'Bali'].map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => handleSearchSubmit(idea)}
                className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-medium text-white transition hover:bg-white hover:text-[#11382C]"
              >
                {idea}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Searched / Visited Locations */}
      {recentLocations.length > 0 && !isSearching && (
        <section className="mt-7 rounded-2xl border border-[#E4DDD2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#0D9488]" />
              <h2 className="text-sm font-bold text-[#11382C]">Recently Explored Locations</h2>
            </div>
            <button
              type="button"
              onClick={handleClearRecent}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#6A7B75] transition hover:bg-[#F2EDE4] hover:text-[#11382C]"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentLocations.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleDirectPlaceSelect(loc)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DDD2] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-semibold text-[#11382C] transition hover:border-[#0D9488] hover:bg-[#0D9488]/10 hover:text-[#0F766E]"
              >
                <span>{loc.name}</span>
                {loc.country && <span className="font-normal text-[#6A7B75]">• {loc.country}</span>}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Filter Bar */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#E4DDD2] bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#52635D] uppercase">
            <Filter className="h-3.5 w-3.5 text-[#0D9488]" />
            Category:
          </span>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === category
                  ? 'bg-[#11382C] text-white'
                  : 'bg-[#F5F1EA] text-[#31423C] hover:bg-[#E7E0D4]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="country-filter" className="text-xs font-semibold text-[#52635D] uppercase">
            Country:
          </label>
          <select
            id="country-filter"
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="rounded-xl border border-[#DDD5C8] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#11382C] focus:border-[#0D9488] focus:outline-none"
          >
            {availableCountries.map((country) => (
              <option key={country} value={country}>
                {country === 'All' ? 'All Countries' : country}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#11382C]">
            {isSearching ? `Search results for "${urlQuery}"` : 'Popular Destination Suggestions'}
          </h2>
          <p className="mt-1 text-sm text-[#52635D]">
            {loading
              ? 'Querying OpenStreetMap Nominatim...'
              : `Showing ${filteredList.length} ${
                  filteredList.length === 1 ? 'destination' : 'destinations'
                }`}
          </p>
        </div>

        {isSearching && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC2] bg-white px-4 py-2 text-xs font-semibold text-[#11382C] transition hover:border-[#0D9488] hover:text-[#0D9488]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#0D9488]" />
            Show popular suggestions
          </button>
        )}
      </div>

      {/* Content */}
      <div className="mt-6">
        {error && (
          <ErrorBanner
            title="Search failed"
            message={error}
            onRetry={() => handleSearchSubmit(urlQuery)}
          />
        )}

        {loading && <CardGridSkeleton count={6} />}

        {!loading && !error && filteredList.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D8CFC2] bg-white px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2EDE4] text-[#0D9488]">
              <MapPinOff className="h-7 w-7" />
            </div>
            <h3 className="font-display mt-4 text-xl font-bold text-[#11382C]">
              No matching destinations found
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#52635D]">
              {isSearching
                ? 'Try a broader city or country name, or clear active category filters.'
                : 'No popular destinations match your current filters.'}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#11382C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D9488]"
            >
              <Compass className="h-4 w-4" />
              Reset filters
            </button>
          </div>
        )}

        {!loading && !error && filteredList.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredList.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
