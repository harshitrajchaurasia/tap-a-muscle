import type { Slug } from '@/data/bodyPaths';

export interface MuscleDef {
  slug: Slug;
  label: string;
  x: number;
  y: number;
  side: 'left' | 'right';
}

export const PILL_HEIGHT = 28;
const PILL_GAP = 4;

/** Labels stand at the height of their muscle, moved down just enough not to touch the one above. */
export function placeLabels(muscles: MuscleDef[], height: number) {
  const next = { left: 0, right: 0 };
  return [...muscles].sort((a, b) => a.y - b.y).map((m) => {
    const labelY = Math.max((m.y / 100) * height, next[m.side]);
    next[m.side] = labelY + PILL_HEIGHT + PILL_GAP;
    return { ...m, labelY };
  });
}
