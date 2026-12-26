import {
    DEFAULT_IMAGE_BASE_URL,
    getExerciseImageUrl,
    getExerciseImageUrls,
    getExerciseThumbnailUrl,
    getImageBaseUrl,
    setCustomImageBaseUrl,
} from '../exerciseImages';

const CDN = DEFAULT_IMAGE_BASE_URL;

afterEach(() => {
  // Reset to default after each test
  setCustomImageBaseUrl(null);
});

describe('getImageBaseUrl', () => {
  it('returns the default CDN by default', () => {
    expect(getImageBaseUrl()).toBe(CDN);
  });

  it('returns custom URL when set', () => {
    setCustomImageBaseUrl('https://my-cdn.com/images');
    expect(getImageBaseUrl()).toBe('https://my-cdn.com/images');
  });

  it('reverts to default when custom URL is cleared', () => {
    setCustomImageBaseUrl('https://my-cdn.com/images');
    setCustomImageBaseUrl(null);
    expect(getImageBaseUrl()).toBe(CDN);
  });
});

describe('getExerciseImageUrl', () => {
  it('resolves default CDN URL', () => {
    expect(getExerciseImageUrl('Bench_Press/0.jpg')).toBe(
      `${CDN}/Bench_Press/0.jpg`
    );
  });

  it('uses custom base URL when set', () => {
    setCustomImageBaseUrl('https://my-cdn.com');
    expect(getExerciseImageUrl('Bench_Press/0.jpg')).toBe(
      'https://my-cdn.com/Bench_Press/0.jpg'
    );
  });
});

describe('getExerciseImageUrls', () => {
  it('maps all image paths to full URLs', () => {
    const images = ['Ex/0.jpg', 'Ex/1.jpg'];
    const urls = getExerciseImageUrls(images);
    expect(urls).toEqual([`${CDN}/Ex/0.jpg`, `${CDN}/Ex/1.jpg`]);
  });

  it('returns empty array for no images', () => {
    expect(getExerciseImageUrls([])).toEqual([]);
  });
});

describe('getExerciseThumbnailUrl', () => {
  it('returns the first image URL', () => {
    const images = ['Ex/0.jpg', 'Ex/1.jpg'];
    expect(getExerciseThumbnailUrl(images)).toBe(`${CDN}/Ex/0.jpg`);
  });

  it('returns null for empty images', () => {
    expect(getExerciseThumbnailUrl([])).toBeNull();
  });
});
