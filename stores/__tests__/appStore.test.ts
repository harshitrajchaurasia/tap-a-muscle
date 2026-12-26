import { useAppStore } from '../appStore';

// Reset store state between tests
beforeEach(() => {
  useAppStore.setState({
    selectedMuscle: null,
    bodySide: 'front',
    searchQuery: '',
    favoriteIds: new Set(),
  });
});

describe('appStore', () => {
  describe('selectedMuscle', () => {
    it('starts as null', () => {
      expect(useAppStore.getState().selectedMuscle).toBeNull();
    });

    it('can be set', () => {
      useAppStore.getState().setSelectedMuscle('chest');
      expect(useAppStore.getState().selectedMuscle).toBe('chest');
    });

    it('can be cleared', () => {
      useAppStore.getState().setSelectedMuscle('chest');
      useAppStore.getState().setSelectedMuscle(null);
      expect(useAppStore.getState().selectedMuscle).toBeNull();
    });
  });

  describe('bodySide', () => {
    it('starts as front', () => {
      expect(useAppStore.getState().bodySide).toBe('front');
    });

    it('can be set directly', () => {
      useAppStore.getState().setBodySide('back');
      expect(useAppStore.getState().bodySide).toBe('back');
    });

    it('toggles between front and back', () => {
      useAppStore.getState().toggleBodySide();
      expect(useAppStore.getState().bodySide).toBe('back');
      useAppStore.getState().toggleBodySide();
      expect(useAppStore.getState().bodySide).toBe('front');
    });
  });

  describe('searchQuery', () => {
    it('starts empty', () => {
      expect(useAppStore.getState().searchQuery).toBe('');
    });

    it('can be set', () => {
      useAppStore.getState().setSearchQuery('bench press');
      expect(useAppStore.getState().searchQuery).toBe('bench press');
    });
  });

  describe('favoriteIds', () => {
    it('starts as empty set', () => {
      expect(useAppStore.getState().favoriteIds.size).toBe(0);
    });

    it('can be set from a full set', () => {
      useAppStore.getState().setFavoriteIds(new Set(['ex1', 'ex2']));
      expect(useAppStore.getState().favoriteIds.size).toBe(2);
      expect(useAppStore.getState().favoriteIds.has('ex1')).toBe(true);
    });

    it('toggleFavoriteId adds an ID', () => {
      useAppStore.getState().toggleFavoriteId('ex1');
      expect(useAppStore.getState().favoriteIds.has('ex1')).toBe(true);
    });

    it('toggleFavoriteId removes an existing ID', () => {
      useAppStore.getState().setFavoriteIds(new Set(['ex1']));
      useAppStore.getState().toggleFavoriteId('ex1');
      expect(useAppStore.getState().favoriteIds.has('ex1')).toBe(false);
    });

    it('toggling creates a new Set (immutable)', () => {
      const before = useAppStore.getState().favoriteIds;
      useAppStore.getState().toggleFavoriteId('ex1');
      const after = useAppStore.getState().favoriteIds;
      expect(before).not.toBe(after);
    });
  });
});
