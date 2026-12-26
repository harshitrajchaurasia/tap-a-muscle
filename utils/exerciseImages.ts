/**
 * Exercise image URL resolution.
 *
 * Default source: free-exercise-db GitHub CDN.
 * Override: set a custom base URL via imageConfigStore to point to your own
 * API / CDN / S3 bucket. The override URL must serve images at the same
 * relative paths (e.g. `<baseUrl>/Barbell_Bench_Press/0.jpg`).
 *
 * Future: admin console will allow per-exercise image overrides stored in
 * SQLite so individual exercises can have custom images while the rest
 * fall back to the default source.
 */

const DEFAULT_BASE_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

let _customBaseUrl: string | null = null;

/** Set a custom base URL that overrides the default GitHub CDN. */
export function setCustomImageBaseUrl(url: string | null): void {
  _customBaseUrl = url;
}

/** Get the currently active base URL. */
export function getImageBaseUrl(): string {
  return _customBaseUrl ?? DEFAULT_BASE_URL;
}

/**
 * Resolve an exercise image path (e.g. "Barbell_Bench_Press/0.jpg")
 * to a full URL.
 */
export function getExerciseImageUrl(imagePath: string): string {
  const base = getImageBaseUrl();
  return `${base}/${imagePath}`;
}

/**
 * Get all image URLs for an exercise given its images array.
 * Returns empty array if no images.
 */
export function getExerciseImageUrls(images: string[]): string[] {
  return images.map(getExerciseImageUrl);
}

/**
 * Get a thumbnail URL (first image) for an exercise.
 * Returns null if no images available.
 */
export function getExerciseThumbnailUrl(images: string[]): string | null {
  if (images.length === 0) return null;
  return getExerciseImageUrl(images[0]);
}

/** The default CDN base URL (for display/reference in admin UI). */
export const DEFAULT_IMAGE_BASE_URL = DEFAULT_BASE_URL;
