import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Heart, Trash2, Sparkles } from 'lucide-react';
import DestinationCard from '../components/DestinationCard';
import { useFavourites } from '../hooks/useFavourites';
import { buildDestinationId, saveFavourites } from '../utils/storage';

export default function FavouritesPage() {
  const { favourites, removeFavourite } = useFavourites();
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClearAll = () => {
    saveFavourites([]);
    setConfirmClear(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E4DDD2] bg-white p-7 shadow-xs sm:flex-row sm:items-center sm:p-9">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488]/10 px-3 py-1 text-xs font-semibold text-[#0D9488]">
            <Heart className="h-3.5 w-3.5 fill-current" />
            Saved in Browser LocalStorage
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#11382C] sm:text-4xl">
            My Favourites
          </h1>
          <p className="mt-1.5 text-sm text-[#52635D]">
            {favourites.length === 0
              ? 'Your personal travel wishlist is waiting for its first destination.'
              : `You have ${favourites.length} saved ${
                  favourites.length === 1 ? 'destination' : 'destinations'
                } ready to revisit anytime.`}
          </p>
        </div>

        {favourites.length > 0 && (
          <div className="flex items-center gap-3">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#DDD5C8] bg-[#FAF8F5] px-4 py-2.5 text-xs font-semibold text-[#52635D] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear wishlist
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5">
                <span className="text-xs font-semibold text-rose-800">Remove all?</span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-full px-2.5 py-1 text-xs font-semibold text-[#52635D] hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Empty State or Grid */}
      {favourites.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D6CEC0] bg-white px-6 py-20 text-center shadow-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
            <Heart className="h-8 w-8" />
          </div>
          <h2 className="font-display mt-5 text-2xl font-bold text-[#11382C]">
            No destinations saved yet
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#52635D]">
            Tap the heart icon on any destination card or details page to build your personal travel
            wishlist. Saved places stay right here even after refreshing your browser.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-full bg-[#11382C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0D9488]"
            >
              <Compass className="h-4 w-4" />
              Explore Destinations
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC2] bg-[#FAF8F5] px-6 py-3 text-sm font-semibold text-[#11382C] transition hover:border-[#0D9488]"
            >
              <Sparkles className="h-4 w-4 text-[#0D9488]" />
              Browse Popular Places
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favourites.map((dest) => {
            const id = buildDestinationId(dest);
            return (
              <DestinationCard
                key={id}
                destination={dest}
                onRemove={() => removeFavourite(id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
