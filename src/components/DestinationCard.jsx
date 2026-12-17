import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, ArrowUpRight } from 'lucide-react';
import { useFavourites } from '../hooks/useFavourites';
import { buildDestinationUrl } from '../utils/storage';
import { fetchDestinationMedia } from '../services/media';
import { getFallbackImage } from '../data/popularDestinations';

export default function DestinationCard({ destination, onRemove }) {
  const { isFavourite, toggleFavourite } = useFavourites();
  const fav = isFavourite(destination);

  const [imgSrc, setImgSrc] = useState(
    destination.image || getFallbackImage(destination.category, destination.name)
  );
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (destination.image) {
      setImgSrc(destination.image);
      return;
    }

    const controller = new AbortController();
    let active = true;

    fetchDestinationMedia(
      {
        name: destination.name,
        country: destination.country,
        category: destination.category,
      },
      { signal: controller.signal }
    )
      .then((media) => {
        if (active && media?.thumbnail) {
          setImgSrc(media.thumbnail);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      controller.abort();
    };
  }, [destination.name, destination.country, destination.category, destination.image]);

  const enrichedDest = {
    ...destination,
    image: imgSrc,
  };

  const targetUrl = buildDestinationUrl(enrichedDest);

  const handleHeartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onRemove) {
      onRemove(destination);
    } else {
      toggleFavourite(enrichedDest);
    }
  };

  return (
    <Link
      to={targetUrl}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4DDD2] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#11382C]/10"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE4DA]">
        <img
          src={imgSrc}
          alt={`${destination.name}${destination.country ? `, ${destination.country}` : ''}`}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgSrc(getFallbackImage(destination.category, destination.name))}
          className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
            imgLoaded ? 'opacity-100' : 'opacity-90'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

        <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#11382C] backdrop-blur-sm">
            {destination.category || 'Destination'}
          </span>

          <button
            type="button"
            onClick={handleHeartClick}
            aria-label={fav ? `Remove ${destination.name} from favourites` : `Save ${destination.name} to favourites`}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 ${
              fav
                ? 'bg-[#0D9488] text-white shadow-md hover:bg-[#0F766E]'
                : 'bg-black/35 text-white hover:bg-white hover:text-[#0D9488]'
            }`}
          >
            <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between text-white">
          <div className="min-w-0">
            <h3 className="font-display truncate text-xl font-bold leading-tight drop-shadow-sm">
              {destination.name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-white/90">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" />
              <span>
                {[destination.region, destination.country].filter(Boolean).join(', ') ||
                  'Global Destination'}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <p className="line-clamp-2 text-sm leading-relaxed text-[#4F5F59]">
          {destination.tagline ||
            `Explore ${destination.name}'s local sights, live 7-day forecast, and interactive map.`}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[#F2EDE4] pt-3 text-xs font-semibold text-[#11382C]">
          <span className="text-[#6A7B75]">
            {Number(destination.lat).toFixed(2)}°, {Number(destination.lon).toFixed(2)}°
          </span>
          <span className="inline-flex items-center gap-1 text-[#0D9488] transition-transform duration-200 group-hover:translate-x-0.5">
            Explore place
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
