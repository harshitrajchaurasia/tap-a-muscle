/**
 * Capitalize the first letter of a string.
 */
export function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a slug (e.g., "front-deltoids") into a readable label ("Front Deltoids").
 */
export function formatSlug(slug: string): string {
  return slug
    .split('-')
    .map(capitalize)
    .join(' ');
}

/**
 * Format a weight value with units.
 */
export function formatWeight(weight: number, unit: 'kg' | 'lbs' = 'lbs'): string {
  return `${weight} ${unit}`;
}

/**
 * Format a duration in seconds to a human-readable string.
 */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}
