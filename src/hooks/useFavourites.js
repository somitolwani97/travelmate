import { useCallback, useEffect, useState } from 'react';
import {
  FAVOURITES_EVENT,
  buildDestinationId,
  getFavourites,
  removeFavouriteById,
  toggleFavouriteDestination,
} from '../utils/storage';

export function useFavourites() {
  const [favourites, setFavourites] = useState(() => getFavourites());

  useEffect(() => {
    const sync = () => setFavourites(getFavourites());
    window.addEventListener(FAVOURITES_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(FAVOURITES_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isFavourite = useCallback(
    (dest) => {
      if (!dest) return false;
      const targetId = buildDestinationId(dest);
      return favourites.some((item) => buildDestinationId(item) === targetId);
    },
    [favourites]
  );

  const toggleFavourite = useCallback((dest) => {
    const { favourites: next, isFavourite: nowFav } = toggleFavouriteDestination(dest);
    setFavourites(next);
    return nowFav;
  }, []);

  const removeFavourite = useCallback((id) => {
    const next = removeFavouriteById(id);
    setFavourites(next);
  }, []);

  return { favourites, isFavourite, toggleFavourite, removeFavourite };
}
