import { Ionicons } from '@expo/vector-icons';
import { AnimatePresence, MotiView } from 'moti';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    FlatList,
    type LayoutChangeEvent,
    NativeScrollEvent,
    NativeSyntheticEvent,
    PanResponder,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';
import type { Slug } from '@/data/bodyPaths';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { BodyMap } from '@/components/BodyMap';
import { BodyMapLabels, LabelsToggle } from '@/components/BodyMapLabels';
import { CollapsibleResultsHeader, type PageSize } from '@/components/CollapsibleResultsHeader';
import { ExpandableExerciseCard } from '@/components/ExpandableExerciseCard';
import { ScrollToTopFab } from '@/components/ScrollToTopFab';
import { SearchBar } from '@/components/SearchBar';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { animation, layout, radii, shadows, spacing, typography } from '@/constants/Theme';
import { bodyHighlighterToExerciseDb, MUSCLE_CATEGORIES, selectableBodyParts } from '@/data/muscle-mapping';
import { useExercises, useExercisesByMuscle, useExercisesByMuscles } from '@/hooks/useExercises';
import { useFavorites } from '@/hooks/useFavorites';
import { useSearch } from '@/hooks/useSearch';
import { useAppStore } from '@/stores/appStore';

// ─── Compact horizontal category chips (for mobile) ────────────────
function CategoryChips({ counts }: { counts?: Record<string, number> }) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const { selectedCategory, setSelectedCategory, setBrowseAll, browseAll } = useAppStore();

  return (
    <View style={chipStyles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={chipStyles.scrollContent}
      >
        <AnimatedButton
          onPress={() => setBrowseAll(!browseAll)}
          style={[
            chipStyles.chip,
            {
              backgroundColor: browseAll ? c.primary : c.card,
              borderColor: browseAll ? c.primary : c.border,
            },
          ]}
          haptic="light"
        >
          <Ionicons name="grid-outline" size={14} color={browseAll ? '#fff' : c.primary} />
          <Text style={[chipStyles.chipLabel, { color: browseAll ? '#fff' : c.text }]}>All</Text>
        </AnimatedButton>
        {MUSCLE_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <AnimatedButton
              key={cat.id}
              onPress={() => setSelectedCategory(isActive ? null : cat.id)}
              style={[
                chipStyles.chip,
                {
                  backgroundColor: isActive ? c.primary : c.card,
                  borderColor: isActive ? c.primary : c.border,
                },
              ]}
              haptic="light"
            >
              <Ionicons
                name={cat.icon as keyof typeof Ionicons.glyphMap}
                size={14}
                color={isActive ? '#fff' : c.primary}
              />
              <Text style={[chipStyles.chipLabel, { color: isActive ? '#fff' : c.text }]}>
                {cat.label}
              </Text>
              {counts?.[cat.id] != null && (
                <Text
                  style={[
                    chipStyles.chipCount,
                    { color: isActive ? 'rgba(255,255,255,0.7)' : c.tertiaryText },
                  ]}
                >
                  {counts[cat.id]}
                </Text>
              )}
            </AnimatedButton>
          );
        })}
      </ScrollView>
    </View>
  );
}

const chipStyles = StyleSheet.create({
  wrapper: { paddingVertical: spacing.sm },
  scrollContent: { paddingHorizontal: layout.screenPadding, gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  chipLabel: { ...typography.buttonSmall },
  chipCount: { ...typography.caption },
});

// ─── Main home screen ───────────────────────────────────────────────
/** Scroll threshold (px) before FAB appears — roughly body map + chips height */
const SCROLL_FAB_THRESHOLD = 350;

/** Draggable split-panel defaults (wide layout) */
const DEFAULT_SPLIT = 0.55;
const MIN_SPLIT = 0.30;
const MAX_SPLIT = 0.80;

export default function HomeScreen() {
  const { width, height: windowHeight } = useWindowDimensions();
  const isWide = width >= 768;
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  // Height available for body map SVG so everything fits without scrolling.
  // Subtract: search bar (~56) + tab bar (~56) + buttons row (~52) +
  // Muscle Groups section (~230) + paddings (~60).
  const WIDE_CHROME_HEIGHT = 454;
  const NARROW_CHROME_HEIGHT = 380;
  const maxBodyHeight = Math.max(200, windowHeight - (isWide ? WIDE_CHROME_HEIGHT : NARROW_CHROME_HEIGHT));

  const {
    searchQuery,
    selectedMuscle,
    setSelectedMuscle,
    bodySide,
    selectedCategory,
    browseAll,
    setSelectedCategory,
    setBrowseAll,
  } = useAppStore();
  const { exercises: allExercises } = useExercises();
  const { isFavorite, toggle: toggleFavorite } = useFavorites();

  // ─── Collapse state ─────────────────────────────────────────────
  const [isCollapsed, setIsCollapsed] = useState(false);

  // ─── Expanded exercise cards ───────────────────────────────────
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // ─── Body map labels visibility ─────────────────────────────────
  const [showLabels, setShowLabels] = useState(maxBodyHeight >= 400); // on a short window they would cover the body

  // ─── Draggable split panel (wide layout only) ──────────────────
  const splitAnim = useRef(new Animated.Value(1)).current;
  const userSplitPref = useRef(DEFAULT_SPLIT);
  const dragOrigin = useRef(1);
  const rowWidthRef = useRef(width);
  const rightFlex = useRef(
    splitAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
  ).current;

  const onWideRowLayout = useCallback((e: LayoutChangeEvent) => {
    rowWidthRef.current = e.nativeEvent.layout.width;
  }, []);

  const dividerResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderGrant: () => {
        splitAnim.stopAnimation((val) => {
          dragOrigin.current = val;
        });
      },
      onPanResponderMove: (_, { dx }) => {
        const w = rowWidthRef.current;
        if (w <= 0) return;
        const next = Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, dragOrigin.current + dx / w));
        splitAnim.setValue(next);
      },
      onPanResponderRelease: () => {
        splitAnim.stopAnimation((val) => {
          userSplitPref.current = val;
        });
      },
      onPanResponderTerminate: () => {
        splitAnim.stopAnimation((val) => {
          userSplitPref.current = val;
        });
      },
    }),
  ).current;

  // ─── Batch / page-size state ────────────────────────────────────
  const DEFAULT_PAGE_SIZE: PageSize = 20;
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE);
  const [visibleCount, setVisibleCount] = useState<number>(DEFAULT_PAGE_SIZE as number);

  // Auto-expand and reset pagination when selection changes
  const selectionKey = `${selectedMuscle}|${selectedCategory}|${browseAll}|${searchQuery}`;
  useEffect(() => {
    setIsCollapsed(false);
    setVisibleCount(pageSize || Infinity);
    setExpandedIds(new Set());
  }, [selectionKey, pageSize]);

  // ─── Scroll-to-top FAB state ────────────────────────────────────
  const [showFab, setShowFab] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    setShowFab(y > SCROLL_FAB_THRESHOLD);
  }, []);

  const scrollToTop = useCallback(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  // On collapse, also scroll to top so body map is visible
  const handleToggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => {
      if (!prev) {
        // Collapsing — scroll to top
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }
      return !prev;
    });
  }, []);

  // ─── Derived data ───────────────────────────────────────────────
  const selectedExerciseDbMuscle = selectedMuscle
    ? bodyHighlighterToExerciseDb[selectedMuscle as Slug]?.[0] ?? null
    : null;

  const categoryMuscles = useMemo(() => {
    if (!selectedCategory) return [];
    return MUSCLE_CATEGORIES.find((cat) => cat.id === selectedCategory)?.muscles ?? [];
  }, [selectedCategory]);

  // Category highlight slugs for the body map
  const categoryHighlightSlugs = useMemo(() => {
    if (!selectedCategory) return undefined;
    return MUSCLE_CATEGORIES.find((cat) => cat.id === selectedCategory)?.highlightSlugs;
  }, [selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of MUSCLE_CATEGORIES) {
      const matched = new Set<string>();
      for (const ex of allExercises) {
        for (const muscle of cat.muscles)
          if (ex.primaryMuscles.includes(muscle) || ex.secondaryMuscles.includes(muscle)) {
            matched.add(ex.id);
            break;
          }
      }
      counts[cat.id] = matched.size;
    }
    return counts;
  }, [allExercises]);

  // Per-slug exercise counts for the body part list
  const bodyPartCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const slug of selectableBodyParts) {
      const dbMuscles = bodyHighlighterToExerciseDb[slug] ?? [];
      const matched = new Set<string>();
      for (const ex of allExercises) {
        for (const muscle of dbMuscles) {
          if (ex.primaryMuscles.includes(muscle) || ex.secondaryMuscles.includes(muscle)) {
            matched.add(ex.id);
            break;
          }
        }
      }
      counts[slug] = matched.size;
    }
    return counts;
  }, [allExercises]);

  const { exercises: muscleExercises } = useExercisesByMuscle(selectedExerciseDbMuscle);
  const { exercises: categoryExercises } = useExercisesByMuscles(categoryMuscles);
  const searchResults = useSearch(allExercises, searchQuery);

  const displayedExercises = searchQuery.trim()
    ? searchResults
    : browseAll
      ? allExercises
      : selectedCategory
        ? categoryExercises
        : selectedMuscle
          ? muscleExercises
          : [];

  const hasSelection = !!(selectedMuscle || selectedCategory || browseAll || searchQuery.trim());

  // ─── Results panel (stays open once shown, manual collapse) ────
  const [panelOpen, setPanelOpen] = useState(false);
  const prevSelKey = useRef('');

  // Auto-open panel when a new selection is made while panel is closed
  useEffect(() => {
    if (selectionKey !== prevSelKey.current) {
      prevSelKey.current = selectionKey;
      if (hasSelection) {
        setPanelOpen(true);
      }
    }
  }, [selectionKey, hasSelection]);

  const collapsePanel = useCallback(() => {
    setPanelOpen(false);
  }, []);

  // Animate wide-layout split panel based on panelOpen
  useEffect(() => {
    if (!isWide) return;
    const anim = Animated.timing(splitAnim, {
      toValue: panelOpen ? userSplitPref.current : 1,
      duration: 350,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [panelOpen, isWide]);

  // ─── Paginated slice ────────────────────────────────────────────
  const effectivePageSize = pageSize || Infinity; // 0 = show all
  const visibleExercises = useMemo(
    () => displayedExercises.slice(0, visibleCount),
    [displayedExercises, visibleCount],
  );
  const hasMore = visibleCount < displayedExercises.length;

  const loadMore = useCallback(() => {
    if (!hasMore) return;
    setVisibleCount((prev) => Math.min(prev + effectivePageSize, displayedExercises.length));
  }, [hasMore, effectivePageSize, displayedExercises.length]);

  const handlePageSizeChange = useCallback((size: PageSize) => {
    setPageSize(size);
    setVisibleCount(size || Infinity);
  }, []);

  const getHeaderText = () => {
    if (searchQuery.trim())
      return `${displayedExercises.length} result${displayedExercises.length !== 1 ? 's' : ''} for "${searchQuery}"`;
    if (browseAll) return `All ${displayedExercises.length} exercises`;
    if (selectedCategory) {
      const cat = MUSCLE_CATEGORIES.find((cat) => cat.id === selectedCategory);
      return `${displayedExercises.length} exercise${displayedExercises.length !== 1 ? 's' : ''} for ${cat?.label ?? selectedCategory}`;
    }
    if (selectedMuscle)
      return `${displayedExercises.length} exercise${displayedExercises.length !== 1 ? 's' : ''} for ${selectedMuscle.replace(/-/g, ' ')}`;
    return 'Tap a muscle or pick a group';
  };

  const handleClear = () => {
    useAppStore.getState().setSelectedMuscle(null);
    setSelectedCategory(null);
    setBrowseAll(false);
    setIsCollapsed(false);
  };

  // ─── Toggle expand for exercise cards ──────────────────────────
  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  // ─── Render exercise item (shared) ────────────────────────────────
  const renderExerciseItem = ({ item, index }: { item: (typeof displayedExercises)[0]; index: number }) => (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        type: 'timing',
        duration: 300,
        delay: Math.min(index, animation.maxStaggerItems) * animation.staggerDelay,
      }}
    >
      <ExpandableExerciseCard
        exercise={item}
        isFavorite={isFavorite(item.id)}
        onToggleFavorite={() => toggleFavorite(item.id)}
        isExpanded={expandedIds.has(item.id)}
        onToggleExpand={() => toggleExpand(item.id)}
        variant={isWide ? 'wide' : 'compact'}
      />
    </MotiView>
  );

  // ─── Body map label helpers ─────────────────────────────────────
  const handleLabelSelect = useCallback((slug: string) => {
    if (selectedMuscle === slug) {
      setSelectedMuscle(null);
    } else {
      setSelectedMuscle(slug);
    }
  }, [selectedMuscle, setSelectedMuscle]);

  const renderLabelsOverlay = useCallback(
    (containerWidth: number, containerHeight: number) =>
      showLabels ? (
        <BodyMapLabels
          bodySide={bodySide}
          selectedMuscle={selectedMuscle}
          onSelectMuscle={handleLabelSelect}
          counts={bodyPartCounts}
          containerWidth={containerWidth}
          containerHeight={containerHeight}
        />
      ) : null,
    [showLabels, bodySide, selectedMuscle, handleLabelSelect, bodyPartCounts],
  );

  const labelsToggle = (
    <LabelsToggle visible={showLabels} onToggle={() => setShowLabels((p) => !p)} />
  );

  // ═══════════════════════════════════════════════════════════════════
  //  WIDE LAYOUT (≥768px): Two-column – body map + cats | results
  // ═══════════════════════════════════════════════════════════════════
  if (isWide) {
    return (
      <View style={[s.container, { backgroundColor: c.background }]}>
        <SearchBar />
        <View style={s.wideRow} onLayout={onWideRowLayout}>
          {/* LEFT: body map + category list — full width when idle, ~55% when results active */}
          <Animated.View style={{ flex: splitAnim }}>
            <ScrollView
              style={s.wideLeft}
              contentContainerStyle={s.wideLeftContent}
              showsVerticalScrollIndicator={false}
            >
            <BodyMap
              categoryHighlightSlugs={categoryHighlightSlugs}
              renderLabels={renderLabelsOverlay}
              extraButtons={labelsToggle}
              maxHeight={maxBodyHeight}
            />
            <View style={s.wideCatsWrap}>
              <Text style={[s.sectionTitle, { color: c.text }]}>Muscle Groups</Text>
              <View style={s.wideCatGrid}>
                {MUSCLE_CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <AnimatedButton
                      key={cat.id}
                      onPress={() => setSelectedCategory(isActive ? null : cat.id)}
                      style={[
                        s.wideCatCard,
                        shadows[colorScheme].card,
                        {
                          backgroundColor: isActive ? c.primary : c.card,
                          borderColor: isActive ? c.primary : c.border,
                        },
                      ]}
                      haptic="light"
                    >
                      <Ionicons
                        name={cat.icon as keyof typeof Ionicons.glyphMap}
                        size={24}
                        color={isActive ? '#fff' : c.primary}
                      />
                      <Text
                        style={[s.wideCatLabel, { color: isActive ? '#fff' : c.text }]}
                        numberOfLines={1}
                      >
                        {cat.label}
                      </Text>
                      {categoryCounts[cat.id] != null && (
                        <Text
                          style={[
                            s.wideCatCount,
                            {
                              color: isActive ? 'rgba(255,255,255,0.7)' : c.tertiaryText,
                            },
                          ]}
                        >
                          {categoryCounts[cat.id]}
                        </Text>
                      )}
                    </AnimatedButton>
                  );
                })}
              </View>
              <AnimatedButton
                onPress={() => setBrowseAll(!browseAll)}
                style={[
                  s.browseAllBtn,
                  { backgroundColor: browseAll ? c.primary : c.primaryLight },
                ]}
                haptic="light"
              >
                <Text style={[s.browseAllText, { color: browseAll ? '#fff' : c.primary }]}>
                  {browseAll ? 'Clear Browse All' : 'Browse All Exercises'}
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={14}
                  color={browseAll ? '#fff' : c.primary}
                />
              </AnimatedButton>
            </View>
          </ScrollView>
          </Animated.View>

          {/* Draggable divider + collapse arrow */}
          {panelOpen && (
            <View style={s.dividerColumn}>
              <AnimatedButton
                onPress={collapsePanel}
                style={[
                  s.collapseArrow,
                  { backgroundColor: c.card, borderColor: c.border },
                ]}
                haptic="light"
                pressScale={0.85}
              >
                <Ionicons name="chevron-forward" size={14} color={c.tertiaryText} />
              </AnimatedButton>
              <View
                {...dividerResponder.panHandlers}
                style={[s.divider, { borderColor: c.border, cursor: 'col-resize' } as any]}
              >
                <View style={[s.dividerTrack, { borderColor: c.border }]}>
                  <View style={[s.dividerKnob, { backgroundColor: c.tertiaryText }]} />
                </View>
              </View>
            </View>
          )}

          {/* RIGHT: results panel — animates in with the split */}
          <Animated.View style={[s.wideRightAnimated, { flex: rightFlex }]}>
            {hasSelection && (
              <CollapsibleResultsHeader
                headerText={getHeaderText()}
                isCollapsed={isCollapsed}
                onToggleCollapse={handleToggleCollapse}
                onClear={handleClear}
                pageSize={pageSize}
                onPageSizeChange={handlePageSizeChange}
              />
            )}
            <AnimatePresence>
              {!isCollapsed && (
                <MotiView
                  key="results"
                  from={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'timing', duration: 200 }}
                  style={s.wideResultsContent}
                >
                  <FlatList
                    data={visibleExercises}
                    keyExtractor={(item) => item.id}
                    renderItem={renderExerciseItem}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    contentContainerStyle={{ paddingBottom: spacing.xl }}
                    ListFooterComponent={
                      hasMore ? (
                        <Text style={[s.loadingMore, { color: c.tertiaryText }]}>
                          Loading more…
                        </Text>
                      ) : null
                    }
                    ListEmptyComponent={
                      <View style={s.emptyState}>
                        <Ionicons
                          name={hasSelection ? 'search-outline' : 'body-outline'}
                          size={48}
                          color={c.tertiaryText}
                        />
                        <Text style={[s.emptyText, { color: c.secondaryText }]}>
                          {hasSelection
                            ? 'No exercises found'
                            : 'Tap a muscle on the body map\nor pick a category to explore'}
                        </Text>
                      </View>
                    }
                  />
                </MotiView>
              )}
            </AnimatePresence>
            {isCollapsed && hasSelection && (
              <View style={s.collapsedHint}>
                <Ionicons name="layers-outline" size={20} color={c.tertiaryText} />
                <Text style={[s.collapsedHintText, { color: c.tertiaryText }]}>
                  {displayedExercises.length} exercises hidden — tap header to expand
                </Text>
              </View>
            )}
          </Animated.View>
        </View>
      </View>
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  //  NARROW LAYOUT (<768px): Body map always visible + chip categories
  //  + collapsible results + scroll-to-top FAB
  // ═══════════════════════════════════════════════════════════════════
  return (
    <View style={[s.container, { backgroundColor: c.background }]}>
      <SearchBar />
      <FlatList
        ref={flatListRef}
        data={isCollapsed ? [] : visibleExercises}
        keyExtractor={(item) => item.id}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onEndReached={isCollapsed ? undefined : loadMore}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <>
            {/* Body map — ALWAYS visible, with category highlighting */}
            {!searchQuery.trim() && (
              <View>
                <BodyMap
                  categoryHighlightSlugs={categoryHighlightSlugs}
                  renderLabels={renderLabelsOverlay}
                  extraButtons={labelsToggle}
                  maxHeight={maxBodyHeight}
                />
              </View>
            )}

            {/* Horizontal category chips — ALWAYS visible */}
            {!searchQuery.trim() && <CategoryChips counts={categoryCounts} />}

            {/* Collapsible results header or prompt */}
            {hasSelection ? (
              <CollapsibleResultsHeader
                headerText={getHeaderText()}
                isCollapsed={isCollapsed}
                onToggleCollapse={handleToggleCollapse}
                onClear={handleClear}
                pageSize={pageSize}
                onPageSizeChange={handlePageSizeChange}
              />
            ) : !searchQuery.trim() ? (
              <View style={s.mobilePrompt}>
                <Ionicons name="finger-print-outline" size={20} color={c.tertiaryText} />
                <Text style={[s.mobilePromptText, { color: c.tertiaryText }]}>
                  Tap a muscle above or pick a category
                </Text>
              </View>
            ) : null}

            {/* Collapsed hint (when results are hidden) */}
            {isCollapsed && hasSelection && (
              <View style={s.collapsedHint}>
                <Ionicons name="layers-outline" size={20} color={c.tertiaryText} />
                <Text style={[s.collapsedHintText, { color: c.tertiaryText }]}>
                  {displayedExercises.length} exercises hidden — tap header to expand
                </Text>
              </View>
            )}
          </>
        }
        renderItem={renderExerciseItem}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        ListFooterComponent={
          !isCollapsed && hasMore ? (
            <Text style={[s.loadingMore, { color: c.tertiaryText }]}>
              Loading more…
            </Text>
          ) : null
        }
        ListEmptyComponent={
          !isCollapsed && hasSelection ? (
            <View style={s.emptyState}>
              <Ionicons name="search-outline" size={36} color={c.tertiaryText} />
              <Text style={[s.emptyText, { color: c.secondaryText }]}>No exercises found</Text>
            </View>
          ) : null
        }
      />
      {/* Scroll-to-top FAB */}
      <ScrollToTopFab visible={showFab} onPress={scrollToTop} />
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: { flex: 1 },

  // Wide layout
  wideRow: { flex: 1, flexDirection: 'row' },
  wideLeft: { flex: 1 },
  wideLeftContent: { paddingBottom: spacing['2xl'] },
  wideCatsWrap: {
    paddingHorizontal: layout.screenPadding,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  sectionTitle: { ...typography.heading3, marginBottom: spacing.xs },
  wideCatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  wideCatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    minWidth: 160,
    flexGrow: 1,
  },
  wideCatLabel: { ...typography.body, fontWeight: '600' },
  wideCatCount: { ...typography.bodySmall, marginLeft: 'auto' },
  browseAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.sm,
    marginTop: spacing.xs,
  },
  browseAllText: { ...typography.buttonSmall },
  wideRight: { flex: 1 },
  wideRightAnimated: { overflow: 'hidden' },
  wideResultsContent: { flex: 1 },

  // Draggable divider
  dividerColumn: {
    alignItems: 'center',
    zIndex: 20,
  },
  collapseArrow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginTop: spacing.sm,
    marginBottom: -spacing.xs,
  },
  divider: {
    flex: 1,
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
    // Invisible touch area extends beyond the visible track
  },
  dividerTrack: {
    width: 1,
    height: '100%',
    borderLeftWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerKnob: {
    width: 4,
    height: 36,
    borderRadius: 2,
    opacity: 0.5,
  },

  // Collapsed hint
  collapsedHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing['2xl'],
  },
  collapsedHintText: { ...typography.bodySmall },

  // Empty state
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing['4xl'],
    gap: spacing.md,
  },
  emptyText: { ...typography.body, textAlign: 'center' },

  // Loading more indicator
  loadingMore: {
    ...typography.bodySmall,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },

  // Mobile prompt
  mobilePrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    paddingHorizontal: layout.screenPadding,
  },
  mobilePromptText: { ...typography.bodySmall },

});
