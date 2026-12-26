import {
    BACK_OUTLINE,
    BACK_VIEWBOX,
    BODY_BACK,
    BODY_FRONT,
    FRONT_OUTLINE,
    FRONT_VIEWBOX,
    type BodyPartPath,
} from '../bodyPaths';

// ─── Helper ──────────────────────────────────────────────────────────
function validatePart(part: BodyPartPath) {
  expect(part.slug).toBeTruthy();
  expect(typeof part.slug).toBe('string');
  expect(part.defaultColor).toBeTruthy();
  expect(typeof part.defaultColor).toBe('string');

  const { common, left, right } = part.paths;
  const hasCommon = Array.isArray(common) && common.length > 0;
  const hasLeft = Array.isArray(left) && left.length > 0;
  const hasRight = Array.isArray(right) && right.length > 0;
  expect(hasCommon || hasLeft || hasRight).toBe(true);

  // Every path string must be non-empty
  for (const d of common ?? []) {
    expect(d.length).toBeGreaterThan(0);
  }
  for (const d of left ?? []) {
    expect(d.length).toBeGreaterThan(0);
  }
  for (const d of right ?? []) {
    expect(d.length).toBeGreaterThan(0);
  }
}

// ─── BODY_FRONT ─────────────────────────────────────────────────────
describe('BODY_FRONT', () => {
  it('has 19 muscle group entries', () => {
    expect(BODY_FRONT).toHaveLength(19);
  });

  it('every entry has a valid slug, defaultColor, and non-empty paths', () => {
    for (const part of BODY_FRONT) {
      validatePart(part);
    }
  });

  it('contains no duplicate slugs', () => {
    const slugs = BODY_FRONT.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('includes key muscle groups', () => {
    const slugs = BODY_FRONT.map((p) => p.slug);
    expect(slugs).toContain('chest');
    expect(slugs).toContain('abs');
    expect(slugs).toContain('biceps');
    expect(slugs).toContain('quadriceps');
    expect(slugs).toContain('deltoids');
  });
});

// ─── BODY_BACK ──────────────────────────────────────────────────────
describe('BODY_BACK', () => {
  it('has 16 muscle group entries', () => {
    expect(BODY_BACK).toHaveLength(16);
  });

  it('every entry has a valid slug, defaultColor, and non-empty paths', () => {
    for (const part of BODY_BACK) {
      validatePart(part);
    }
  });

  it('contains no duplicate slugs', () => {
    const slugs = BODY_BACK.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('includes key muscle groups', () => {
    const slugs = BODY_BACK.map((p) => p.slug);
    expect(slugs).toContain('upper-back');
    expect(slugs).toContain('lower-back');
    expect(slugs).toContain('gluteal');
    expect(slugs).toContain('hamstring');
    expect(slugs).toContain('trapezius');
  });
});

// ─── ViewBox constants ──────────────────────────────────────────────
describe('ViewBox constants', () => {
  it('FRONT_VIEWBOX is "0 0 724 1448"', () => {
    expect(FRONT_VIEWBOX).toBe('0 0 724 1448');
  });

  it('BACK_VIEWBOX is "724 0 724 1448"', () => {
    expect(BACK_VIEWBOX).toBe('724 0 724 1448');
  });
});

// ─── Outline paths ──────────────────────────────────────────────────
describe('Outline paths', () => {
  it('FRONT_OUTLINE is a non-empty string', () => {
    expect(typeof FRONT_OUTLINE).toBe('string');
    expect(FRONT_OUTLINE.length).toBeGreaterThan(100);
  });

  it('BACK_OUTLINE is a non-empty string', () => {
    expect(typeof BACK_OUTLINE).toBe('string');
    expect(BACK_OUTLINE.length).toBeGreaterThan(100);
  });
});

// ─── Cross-side consistency ─────────────────────────────────────────
describe('Cross-side consistency', () => {
  it('head and hair appear in both front and back', () => {
    const frontSlugs = BODY_FRONT.map((p) => p.slug);
    const backSlugs = BODY_BACK.map((p) => p.slug);

    expect(frontSlugs).toContain('head');
    expect(frontSlugs).toContain('hair');
    expect(backSlugs).toContain('head');
    expect(backSlugs).toContain('hair');
  });

  it('every slug is a non-empty lowercase string with optional hyphens', () => {
    const allParts = [...BODY_FRONT, ...BODY_BACK];
    for (const part of allParts) {
      expect(part.slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
    }
  });
});
