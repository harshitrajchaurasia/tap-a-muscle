import type { Slug } from '@/data/bodyPaths';

interface ExtendedBodyPart {
  slug: Slug;
  intensity: number;
}
import { bodyHighlighterToExerciseDb, exerciseDbToBodyHighlighter } from '@/data/muscle-mapping';

/**
 * Given a body highlighter slug, returns the exercise DB muscle names
 * that should be queried for exercises.
 */
export function getExerciseMusclesForBodyPart(slug: Slug): string[] {
  return bodyHighlighterToExerciseDb[slug] ?? [];
}

/**
 * Given an exercise DB muscle name, returns the body highlighter slugs
 * that should be highlighted on the body map.
 */
export function getBodyPartsForMuscle(exerciseDbMuscle: string): Slug[] {
  return exerciseDbToBodyHighlighter[exerciseDbMuscle] ?? [];
}

/**
 * Given an exercise's primaryMuscles and secondaryMuscles arrays,
 * returns body highlighter data for rendering.
 */
export function getHighlightDataForExercise(
  primaryMuscles: string[],
  secondaryMuscles: string[]
): ExtendedBodyPart[] {
  const highlights: ExtendedBodyPart[] = [];
  const seen = new Set<string>();

  for (const muscle of primaryMuscles) {
    for (const slug of getBodyPartsForMuscle(muscle)) {
      if (!seen.has(slug)) {
        highlights.push({ slug, intensity: 2 });
        seen.add(slug);
      }
    }
  }

  for (const muscle of secondaryMuscles) {
    for (const slug of getBodyPartsForMuscle(muscle)) {
      if (!seen.has(slug)) {
        highlights.push({ slug, intensity: 1 });
        seen.add(slug);
      }
    }
  }

  return highlights;
}
