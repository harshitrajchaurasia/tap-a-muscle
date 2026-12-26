import {
    capitalize,
    formatDuration,
    formatSlug,
    formatWeight,
} from '../formatters';

describe('capitalize', () => {
  it('capitalizes the first letter', () => {
    expect(capitalize('hello')).toBe('Hello');
  });

  it('returns empty string unchanged', () => {
    expect(capitalize('')).toBe('');
  });

  it('handles single character', () => {
    expect(capitalize('a')).toBe('A');
  });

  it('does not alter already-capitalized strings', () => {
    expect(capitalize('Hello')).toBe('Hello');
  });
});

describe('formatSlug', () => {
  it('converts a hyphenated slug to title case', () => {
    expect(formatSlug('front-deltoids')).toBe('Front Deltoids');
  });

  it('handles single word slugs', () => {
    expect(formatSlug('chest')).toBe('Chest');
  });

  it('handles multi-word slugs', () => {
    expect(formatSlug('upper-back')).toBe('Upper Back');
  });
});

describe('formatWeight', () => {
  it('defaults to lbs', () => {
    expect(formatWeight(135)).toBe('135 lbs');
  });

  it('uses kg when specified', () => {
    expect(formatWeight(60, 'kg')).toBe('60 kg');
  });

  it('handles zero', () => {
    expect(formatWeight(0)).toBe('0 lbs');
  });
});

describe('formatDuration', () => {
  it('formats seconds only', () => {
    expect(formatDuration(45)).toBe('45s');
  });

  it('formats minutes only', () => {
    expect(formatDuration(120)).toBe('2m');
  });

  it('formats minutes and seconds', () => {
    expect(formatDuration(90)).toBe('1m 30s');
  });

  it('handles zero', () => {
    expect(formatDuration(0)).toBe('0s');
  });
});
