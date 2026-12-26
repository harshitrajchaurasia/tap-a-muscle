/**
 * Mapping between react-native-body-highlighter Slug values
 * and free-exercise-db primaryMuscles values.
 *
 * Body highlighter Slug type:
 * "abs" | "adductors" | "ankles" | "biceps" | "calves" | "chest" |
 * "deltoids" | "feet" | "forearm" | "gluteal" | "hamstring" | "hands" |
 * "hair" | "head" | "knees" | "lower-back" | "neck" | "obliques" |
 * "quadriceps" | "tibialis" | "trapezius" | "triceps" | "upper-back"
 */

import type { Slug } from './bodyPaths';

/** Maps a body highlighter Slug to exercise DB muscle name(s) */
export const bodyHighlighterToExerciseDb: Partial<Record<Slug, string[]>> = {
  chest: ['chest'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  deltoids: ['shoulders'],
  abs: ['abdominals'],
  obliques: ['abdominals'],
  quadriceps: ['quadriceps'],
  hamstring: ['hamstrings'],
  calves: ['calves'],
  gluteal: ['glutes'],
  trapezius: ['traps'],
  'upper-back': ['middle back', 'lats'],
  'lower-back': ['lower back'],
  forearm: ['forearms'],
  adductors: ['adductors'],
  neck: ['neck'],
};

/** Reverse mapping: exercise DB muscle name -> body highlighter Slug(s) */
export const exerciseDbToBodyHighlighter: Record<string, Slug[]> = {};

// Build the reverse mapping
for (const [slug, muscles] of Object.entries(bodyHighlighterToExerciseDb)) {
  for (const muscle of muscles!) {
    if (!exerciseDbToBodyHighlighter[muscle]) {
      exerciseDbToBodyHighlighter[muscle] = [];
    }
    if (!exerciseDbToBodyHighlighter[muscle].includes(slug as Slug)) {
      exerciseDbToBodyHighlighter[muscle].push(slug as Slug);
    }
  }
}

/** All unique muscle names used in the exercise database */
export const allExerciseDbMuscles = [
  'abdominals',
  'abductors',
  'adductors',
  'biceps',
  'calves',
  'chest',
  'forearms',
  'glutes',
  'hamstrings',
  'lats',
  'lower back',
  'middle back',
  'neck',
  'quadriceps',
  'shoulders',
  'traps',
  'triceps',
] as const;

export type ExerciseDbMuscle = (typeof allExerciseDbMuscles)[number];

/** Body highlighter slugs that map to exercises (selectable on the body map) */
export const selectableBodyParts: Slug[] = Object.keys(bodyHighlighterToExerciseDb).filter(
  (slug) => bodyHighlighterToExerciseDb[slug as Slug]!.length > 0
) as Slug[];

// ─── Muscle Group Categories ────────────────────────────────────────
// Maps high-level body regions to exercise DB muscle names.
// Used by CategoryCards on the home screen for quick browsing.

export interface MuscleCategory {
  id: string;
  label: string;
  icon: string; // Ionicons name
  muscles: string[];
  /** Body-highlighter slugs to highlight when this category is active */
  highlightSlugs: Slug[];
}

/**
 * Which body side each slug is visible on.
 * Used by BodyMap to auto-flip when a category's muscles are all on the other side.
 */
export const SLUG_VISIBILITY: Partial<Record<Slug, 'front' | 'back' | 'both'>> = {
  chest: 'front',
  abs: 'front',
  obliques: 'front',
  quadriceps: 'front',
  biceps: 'front',
  adductors: 'front',
  'upper-back': 'back',
  'lower-back': 'back',
  trapezius: 'back',
  hamstring: 'back',
  gluteal: 'back',
  calves: 'back',
  deltoids: 'both',
  forearm: 'both',
  triceps: 'both',
  neck: 'both',
};

export const MUSCLE_CATEGORIES: MuscleCategory[] = [
  {
    id: 'arms',
    label: 'Arms',
    icon: 'fitness-outline',
    muscles: ['biceps', 'triceps', 'forearms'],
    highlightSlugs: ['biceps', 'triceps', 'forearm'],
  },
  {
    id: 'chest',
    label: 'Chest',
    icon: 'shield-outline',
    muscles: ['chest'],
    highlightSlugs: ['chest'],
  },
  {
    id: 'back',
    label: 'Back',
    icon: 'layers-outline',
    muscles: ['lats', 'middle back', 'lower back', 'traps'],
    highlightSlugs: ['upper-back', 'lower-back', 'trapezius'],
  },
  {
    id: 'shoulders',
    label: 'Shoulders',
    icon: 'arrow-up-circle-outline',
    muscles: ['shoulders', 'traps'],
    highlightSlugs: ['deltoids', 'trapezius'],
  },
  {
    id: 'core',
    label: 'Core',
    icon: 'radio-button-on-outline',
    muscles: ['abdominals'],
    highlightSlugs: ['abs', 'obliques'],
  },
  {
    id: 'legs',
    label: 'Legs',
    icon: 'walk-outline',
    muscles: ['quadriceps', 'hamstrings', 'calves', 'glutes', 'adductors'],
    highlightSlugs: ['quadriceps', 'hamstring', 'calves', 'gluteal', 'adductors'],
  },
];
