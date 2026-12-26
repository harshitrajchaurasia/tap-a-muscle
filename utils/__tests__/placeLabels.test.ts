import { placeLabels } from '../placeLabels';

const at = (slug: string, y: number, side: 'left' | 'right') => ({ slug: slug as never, label: slug, x: 50, y, side });

it('keeps labels on one side apart, and leaves the others at their muscle', () => {
  const [neck, chest, delts] = placeLabels([at('chest', 11, 'right'), at('neck', 10, 'right'), at('delts', 50, 'left')], 300);
  expect(neck.labelY).toBe(30);
  expect(chest.labelY - neck.labelY).toBeGreaterThanOrEqual(28);
  expect(delts.labelY).toBe(150);
});
