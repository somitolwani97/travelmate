import { useEffect, useRef, useState } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { searchDestinations } from '../services/nominatim';

export default function SearchBar({
  placeholder = 'Search any city, island, or country...',
  initialValue = '',
  buttonLabel = 'Search',
  onSubmitSearch,
  onSelectPlace,
  enableSuggestions = true,
  variant = 'light',
}) {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const suppressNextOpenRef = useRef(false);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!enableSuggestions) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchDestinations(trimmed, {
          limit: 5,
          signal: controller.signal,
        });
        setSuggestions(results);
        if (!suppressNextOpenRef.current) {
          setOpen(true);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, 380);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, enableSuggestions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    suppressNextOpenRef.current = true;
    setOpen(false);
    setSuggestions([]);
    if (onSubmitSearch && query.trim()) {
      onSubmitSearch(query.trim());
    }
  };

  const handlePick = (place) => {
    suppressNextOpenRef.current = true;
    setQuery(place.name);
    setOpen(false);
    setSuggestions([]);
    if (onSelectPlace) {
      onSelectPlace(place);
    } else if (onSubmitSearch) {
      onSubmitSearch(place.name);
    }
  };

  const isHero = variant === 'hero';

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className={`flex w-full items-center gap-1.5 rounded-full border p-1.5 transition-shadow sm:gap-2 ${
          isHero
            ? 'border-white/25 bg-white/95 shadow-2xl shadow-black/20 backdrop-blur-md focus-within:ring-2 focus-within:ring-[#0D9488]'
            : 'border-[#DDD5C8] bg-white shadow-sm focus-within:border-[#0D9488] focus-within:ring-2 focus-within:ring-[#0D9488]/20'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 pl-2.5 sm:gap-2.5 sm:pl-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#0D9488] sm:h-5 sm:w-5" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              suppressNextOpenRef.current = false;
              setQuery(e.target.value);
              if (enableSuggestions && e.target.value.trim().length >= 2) {
                setOpen(true);
              }
            }}
            onFocus={() => {
              if (suggestions.length > 0) setOpen(true);
            }}
            placeholder={placeholder}
            className="min-w-0 w-full bg-transparent py-2 text-sm text-[#1A2421] placeholder-[#7B8B85] focus:outline-none sm:text-base"
            aria-label={placeholder}
          />
          {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0D9488]" />}
          {query && !loading && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                setOpen(false);
              }}
              className="shrink-0 rounded-full p-1 text-[#7B8B85] hover:bg-[#F2EDE4] hover:text-[#11382C]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="shrink-0 whitespace-nowrap rounded-full bg-[#11382C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0D9488] active:scale-[0.99] sm:px-6 sm:py-2.5 sm:text-sm"
        >
          {buttonLabel}
        </button>
      </form>

      {enableSuggestions && open && suggestions.length > 0 && (
        <div className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-[#E4DDD2] bg-white shadow-xl shadow-[#11382C]/10">
          <div className="border-b border-[#F2EDE4] px-4 py-2 text-[11px] font-semibold tracking-wider text-[#6A7B75] uppercase">
            Matching Locations
          </div>
          <ul className="divide-y divide-[#F5F1EA]">
            {suggestions.map((place) => (
              <li key={place.id}>
                <button
                  type="button"
                  onClick={() => handlePick(place)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#FAF8F5]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0D9488]/10 text-[#0D9488]">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1A2421]">{place.name}</p>
                      <p className="truncate text-xs text-[#6A7B75]">
                        {[place.region, place.country].filter(Boolean).join(', ') || place.displayName}
                      </p>
                    </div>
                  </div>
                  <span className="hidden shrink-0 rounded-full bg-[#F2EDE4] px-2.5 py-0.5 text-[11px] font-medium text-[#31423C] sm:inline-flex">
                    {place.category}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
