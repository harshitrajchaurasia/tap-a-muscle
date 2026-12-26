import { getImageBaseUrl } from '@/utils/exerciseImages';
import { useImageConfigStore } from '../imageConfigStore';

// Reset store state between tests
beforeEach(() => {
  useImageConfigStore.getState().resetToDefaults();
});

describe('imageConfigStore', () => {
  it('starts with null customBaseUrl', () => {
    expect(useImageConfigStore.getState().customBaseUrl).toBeNull();
  });

  it('starts with useLocalImages = false', () => {
    expect(useImageConfigStore.getState().useLocalImages).toBe(false);
  });

  describe('setCustomBaseUrl', () => {
    it('updates store and exerciseImages module', () => {
      useImageConfigStore.getState().setCustomBaseUrl('https://my-cdn.com');
      expect(useImageConfigStore.getState().customBaseUrl).toBe('https://my-cdn.com');
      expect(getImageBaseUrl()).toBe('https://my-cdn.com');
    });

    it('resets to default when set to null', () => {
      useImageConfigStore.getState().setCustomBaseUrl('https://my-cdn.com');
      useImageConfigStore.getState().setCustomBaseUrl(null);
      expect(useImageConfigStore.getState().customBaseUrl).toBeNull();
    });
  });

  describe('resetToDefaults', () => {
    it('resets all values', () => {
      useImageConfigStore.getState().setCustomBaseUrl('https://x.com');
      useImageConfigStore.getState().setUseLocalImages(true);

      useImageConfigStore.getState().resetToDefaults();

      const state = useImageConfigStore.getState();
      expect(state.customBaseUrl).toBeNull();
      expect(state.useLocalImages).toBe(false);
    });
  });
});
