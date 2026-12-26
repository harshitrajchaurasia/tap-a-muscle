import {
    getBodyPartsForMuscle,
    getExerciseMusclesForBodyPart,
    getHighlightDataForExercise,
} from '../muscleMapping';

describe('getExerciseMusclesForBodyPart', () => {
  it('maps "chest" slug to ["chest"]', () => {
    expect(getExerciseMusclesForBodyPart('chest' as any)).toEqual(['chest']);
  });

  it('maps "upper-back" slug to ["middle back", "lats"]', () => {
    expect(getExerciseMusclesForBodyPart('upper-back' as any)).toEqual([
      'middle back',
      'lats',
    ]);
  });

  it('maps "deltoids" slug to ["shoulders"]', () => {
    expect(getExerciseMusclesForBodyPart('deltoids' as any)).toEqual([
      'shoulders',
    ]);
  });

  it('returns empty array for unmapped slug', () => {
    expect(getExerciseMusclesForBodyPart('hair' as any)).toEqual([]);
  });
});

describe('getBodyPartsForMuscle', () => {
  it('maps "chest" muscle to ["chest"] slug', () => {
    expect(getBodyPartsForMuscle('chest')).toEqual(['chest']);
  });

  it('maps "shoulders" to ["deltoids"]', () => {
    expect(getBodyPartsForMuscle('shoulders')).toEqual(['deltoids']);
  });

  it('returns empty array for unknown muscle', () => {
    expect(getBodyPartsForMuscle('nonexistent')).toEqual([]);
  });
});

describe('getHighlightDataForExercise', () => {
  it('returns primary muscles at intensity 2', () => {
    const data = getHighlightDataForExercise(['chest'], []);
    expect(data).toEqual([{ slug: 'chest', intensity: 2 }]);
  });

  it('returns secondary muscles at intensity 1', () => {
    const data = getHighlightDataForExercise([], ['triceps']);
    expect(data).toEqual([{ slug: 'triceps', intensity: 1 }]);
  });

  it('combines primary and secondary without duplicates', () => {
    const data = getHighlightDataForExercise(
      ['chest', 'shoulders'],
      ['triceps', 'chest']
    );
    // chest = primary (2), deltoids=primary (2), triceps=secondary (1)
    // chest appears in both but should only show once as primary
    expect(data).toEqual([
      { slug: 'chest', intensity: 2 },
      { slug: 'deltoids', intensity: 2 },
      { slug: 'triceps', intensity: 1 },
    ]);
  });

  it('returns empty array for no muscles', () => {
    expect(getHighlightDataForExercise([], [])).toEqual([]);
  });

  it('handles multi-slug muscles like "middle back"', () => {
    const data = getHighlightDataForExercise(['middle back'], []);
    expect(data).toEqual([{ slug: 'upper-back', intensity: 2 }]);
  });
});
