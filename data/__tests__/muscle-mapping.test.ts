import {
    allExerciseDbMuscles,
    bodyHighlighterToExerciseDb,
    exerciseDbToBodyHighlighter,
    selectableBodyParts,
} from '../muscle-mapping';

describe('bodyHighlighterToExerciseDb', () => {
  it('has mappings for all selectable body parts', () => {
    for (const slug of selectableBodyParts) {
      const muscles = bodyHighlighterToExerciseDb[slug];
      expect(muscles).toBeDefined();
      expect(muscles!.length).toBeGreaterThan(0);
    }
  });

  it('maps known slugs to correct muscles', () => {
    expect(bodyHighlighterToExerciseDb['chest']).toEqual(['chest']);
    expect(bodyHighlighterToExerciseDb['biceps']).toEqual(['biceps']);
    expect(bodyHighlighterToExerciseDb['hamstring']).toEqual(['hamstrings']);
    expect(bodyHighlighterToExerciseDb['gluteal']).toEqual(['glutes']);
    expect(bodyHighlighterToExerciseDb['abs']).toEqual(['abdominals']);
  });
});

describe('exerciseDbToBodyHighlighter (reverse mapping)', () => {
  it('has entries for all exercise DB muscles that have body parts', () => {
    // Every muscle in the forward map should exist in the reverse map
    for (const muscles of Object.values(bodyHighlighterToExerciseDb)) {
      for (const muscle of muscles!) {
        expect(exerciseDbToBodyHighlighter[muscle]).toBeDefined();
        expect(exerciseDbToBodyHighlighter[muscle].length).toBeGreaterThan(0);
      }
    }
  });

  it('reverse maps "shoulders" back to "deltoids"', () => {
    expect(exerciseDbToBodyHighlighter['shoulders']).toContain('deltoids');
  });

  it('reverse maps "abdominals" to both "abs" and "obliques"', () => {
    expect(exerciseDbToBodyHighlighter['abdominals']).toContain('abs');
    expect(exerciseDbToBodyHighlighter['abdominals']).toContain('obliques');
  });
});

describe('allExerciseDbMuscles', () => {
  it('contains 17 unique muscle names', () => {
    expect(allExerciseDbMuscles.length).toBe(17);
  });

  it('is sorted alphabetically', () => {
    const sorted = [...allExerciseDbMuscles].sort();
    expect(allExerciseDbMuscles).toEqual(sorted);
  });

  it('includes key muscles', () => {
    expect(allExerciseDbMuscles).toContain('chest');
    expect(allExerciseDbMuscles).toContain('biceps');
    expect(allExerciseDbMuscles).toContain('quadriceps');
    expect(allExerciseDbMuscles).toContain('glutes');
  });
});

describe('selectableBodyParts', () => {
  it('has the correct count of selectable parts', () => {
    expect(selectableBodyParts.length).toBe(
      Object.keys(bodyHighlighterToExerciseDb).length
    );
  });

  it('contains known slugs', () => {
    expect(selectableBodyParts).toContain('chest');
    expect(selectableBodyParts).toContain('biceps');
    expect(selectableBodyParts).toContain('quadriceps');
    expect(selectableBodyParts).toContain('upper-back');
  });
});
