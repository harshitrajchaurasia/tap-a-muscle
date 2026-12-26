import { useEffect } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { getFavoriteIds, toggleFavorite } from '@/db/queries';
import { useAppStore } from '@/stores/appStore';

export function useFavorites() {
  const db = useSQLiteContext();
  const favoriteIds = useAppStore((s) => s.favoriteIds);
  const setFavoriteIds = useAppStore((s) => s.setFavoriteIds);
  const toggleFavoriteId = useAppStore((s) => s.toggleFavoriteId);

  useEffect(() => {
    getFavoriteIds(db).then(setFavoriteIds);
  }, [db, setFavoriteIds]);

  const toggle = async (exerciseId: string) => {
    toggleFavoriteId(exerciseId);
    await toggleFavorite(db, exerciseId);
  };

  const isFavorite = (exerciseId: string) => favoriteIds.has(exerciseId);

  return { isFavorite, toggle };
}
