import { DEFAULT_IMAGE_BASE_URL, setCustomImageBaseUrl } from '@/utils/exerciseImages';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

/**
 * Image configuration store.
 *
 * Controls where exercise images are loaded from:
 * - Default: free-exercise-db GitHub CDN
 * - Custom base URL: your own API / CDN / S3 bucket
 * - Per-exercise overrides: (future) stored in SQLite
 *
 * Persisted on web via localStorage, on native via in-memory (for now).
 */

export interface ImageOverride {
  exerciseId: string;
  /** Full URLs for this exercise's images (replaces default) */
  imageUrls: string[];
}

interface ImageConfigState {
  /** Custom base URL override (null = use default CDN) */
  customBaseUrl: string | null;
  /** Whether to use bundled local images from assets/exercises/ */
  useLocalImages: boolean;

  // Actions
  setCustomBaseUrl: (url: string | null) => void;
  setUseLocalImages: (useLocal: boolean) => void;
  resetToDefaults: () => void;
}

/**
 * Simple cross-platform storage adapter.
 * Uses localStorage on web (available in all browsers).
 * On native, falls back to no-op (state resets on restart until AsyncStorage is added).
 */
const crossPlatformStorage: StateStorage = {
  getItem: (name: string) => {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      return localStorage.getItem(name);
    }
    return null;
  },
  setItem: (name: string, value: string) => {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.setItem(name, value);
    }
  },
  removeItem: (name: string) => {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.removeItem(name);
    }
  },
};

export const useImageConfigStore = create<ImageConfigState>()(
  persist(
    (set) => ({
      customBaseUrl: null,
      useLocalImages: false,

      setCustomBaseUrl: (url) => {
        setCustomImageBaseUrl(url);
        set({ customBaseUrl: url });
      },

      setUseLocalImages: (useLocal) => set({ useLocalImages: useLocal }),

      resetToDefaults: () => {
        setCustomImageBaseUrl(null);
        set({
          customBaseUrl: null,
          useLocalImages: false,
        });
      },
    }),
    {
      name: 'tap-a-muscle-image-config',
      storage: createJSONStorage(() => crossPlatformStorage),
      // Rehydrate the side effect (custom URL) when store loads
      onRehydrateStorage: () => (state) => {
        if (state?.customBaseUrl) {
          setCustomImageBaseUrl(state.customBaseUrl);
        }
      },
    }
  )
);

/** Helper: get the display label for the current image source */
export function getImageSourceLabel(state: Pick<ImageConfigState, 'useLocalImages' | 'customBaseUrl'>): string {
  if (state.useLocalImages) return 'Local (bundled)';
  if (state.customBaseUrl) return 'Custom URL';
  return 'Default (GitHub CDN)';
}

/** The default CDN URL (re-exported for convenience in UI) */
export { DEFAULT_IMAGE_BASE_URL };
