import { create } from 'zustand';

type BodySide = 'front' | 'back';

interface AppState {
  // Body map state
  selectedMuscle: string | null;
  bodySide: BodySide;
  setSelectedMuscle: (muscle: string | null) => void;
  setBodySide: (side: BodySide) => void;
  toggleBodySide: () => void;

  // Category / browse state
  selectedCategory: string | null;
  browseAll: boolean;
  setSelectedCategory: (categoryId: string | null) => void;
  setBrowseAll: (browseAll: boolean) => void;

  // Search state
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Favorites (IDs cached from SQLite for quick lookups)
  favoriteIds: Set<string>;
  setFavoriteIds: (ids: Set<string>) => void;
  toggleFavoriteId: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedMuscle: null,
  bodySide: 'front',
  setSelectedMuscle: (muscle) => set({ selectedMuscle: muscle, selectedCategory: null, browseAll: false }),
  setBodySide: (side) => set({ bodySide: side }),
  toggleBodySide: () =>
    set((state) => ({ bodySide: state.bodySide === 'front' ? 'back' : 'front' })),

  selectedCategory: null,
  browseAll: false,
  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId, selectedMuscle: null, browseAll: false }),
  setBrowseAll: (browseAll) => set({ browseAll, selectedMuscle: null, selectedCategory: null }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  favoriteIds: new Set(),
  setFavoriteIds: (ids) => set({ favoriteIds: ids }),
  toggleFavoriteId: (id) =>
    set((state) => {
      const next = new Set(state.favoriteIds);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return { favoriteIds: next };
    }),
}));
