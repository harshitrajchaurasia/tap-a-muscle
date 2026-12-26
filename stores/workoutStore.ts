import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

/**
 * Active workout state.
 *
 * Minimal store — only tracks WHICH session is active and when it started.
 * All actual workout data (sets, reps, exercises) lives in SQLite via db/queries.
 * This store is persisted so the workout survives app backgrounding/restart.
 */

interface WorkoutState {
  /** ID of the currently in-progress workout session (null = no active workout) */
  activeSessionId: string | null;
  /** Unix timestamp (ms) when the workout was started — for timer calculation */
  startTime: number | null;
  /** Name of the active workout (for display without DB lookup) */
  activeSessionName: string | null;

  // Actions
  setActiveSession: (id: string, startTime: number, name: string) => void;
  clearActiveSession: () => void;
}

/**
 * Cross-platform storage adapter.
 * Uses localStorage on web, no-op on native (until AsyncStorage is added).
 * Same pattern as imageConfigStore.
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

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set) => ({
      activeSessionId: null,
      startTime: null,
      activeSessionName: null,

      setActiveSession: (id, startTime, name) =>
        set({ activeSessionId: id, startTime, activeSessionName: name }),

      clearActiveSession: () =>
        set({ activeSessionId: null, startTime: null, activeSessionName: null }),
    }),
    {
      name: 'tap-a-muscle-workout',
      storage: createJSONStorage(() => crossPlatformStorage),
    }
  )
);
