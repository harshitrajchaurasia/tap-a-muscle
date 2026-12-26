import { AnimatedButton } from '@/components/AnimatedPressable';
import { BodyMapSvg, type HighlightedMuscle } from '@/components/BodyMapSvg';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { radii, spacing, typography } from '@/constants/Theme';
import { type Slug } from '@/data/bodyPaths';
import { bodyHighlighterToExerciseDb, SLUG_VISIBILITY } from '@/data/muscle-mapping';
import { useAppStore } from '@/stores/appStore';
import { MotiView } from 'moti';
import { type ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { type LayoutChangeEvent, Platform, StyleSheet, Text, View } from 'react-native';

/** SVG viewBox intrinsic aspect ratio: 724 × 1448 → ratio 1:2 */
const SVG_ASPECT = 724 / 1448;
const MAX_BODY_W = 500;

interface BodyMapProps {
  onMuscleSelect?: (exerciseDbMuscles: string[]) => void;
  /** Slugs to highlight at low intensity (e.g. from a selected category) */
  categoryHighlightSlugs?: Slug[];
  /** Render labels overlay — receives containerWidth so it can position correctly */
  renderLabels?: (containerWidth: number, containerHeight: number) => ReactNode;
  /** Extra buttons rendered next to the front/back toggle (e.g. LabelsToggle) */
  extraButtons?: ReactNode;
  /** Maximum height for the body SVG — scale is constrained by both width and height */
  maxHeight?: number;
}

export function BodyMap({ onMuscleSelect, categoryHighlightSlugs, renderLabels, extraButtons, maxHeight }: BodyMapProps) {
  const colorScheme = useColorScheme();
  const { selectedMuscle, setSelectedMuscle, bodySide, setBodySide, toggleBodySide } = useAppStore();

  // ─── Dynamic sizing based on container width ─────────────────────
  const [containerW, setContainerW] = useState(0);
  const onContainerLayout = useCallback((e: LayoutChangeEvent) => {
    setContainerW(e.nativeEvent.layout.width);
  }, []);

  // Constrain by width, then by maxHeight if provided
  const widthConstrained = Math.min(containerW, MAX_BODY_W);
  const heightFromWidth = widthConstrained / SVG_ASPECT;
  const actualH = maxHeight && maxHeight > 0
    ? Math.min(heightFromWidth, maxHeight)
    : heightFromWidth;
  const actualW = actualH * SVG_ASPECT;
  const bodyH = actualH;

  // Build multi-highlight data array:
  // - Category slugs at intensity 1 (lightest)
  // - Selected muscle at intensity 3 (darkest)
  const highlightedMuscles: HighlightedMuscle[] = [];

  if (categoryHighlightSlugs && categoryHighlightSlugs.length > 0) {
    for (const slug of categoryHighlightSlugs) {
      // Don't double-add the individually selected muscle
      if (slug !== selectedMuscle) {
        highlightedMuscles.push({ slug, intensity: 1 });
      }
    }
  }

  if (selectedMuscle) {
    highlightedMuscles.push({ slug: selectedMuscle as Slug, intensity: 3 });
  }

  // ─── Web-only hover glow on SVG muscle paths ─────────────────
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const id = 'bodymap-hover-css';
    if (document.getElementById(id)) return; // already injected
    const style = document.createElement('style');
    style.id = id;
    style.textContent = [
      '#bodymap-container svg path {',
      '  transition: filter 0.2s ease, opacity 0.15s ease;',
      '  cursor: pointer;',
      '}',
      '#bodymap-container svg path:hover {',
      '  filter: brightness(1.35) drop-shadow(0 0 6px rgba(239,68,68,0.45));',
      '}',
    ].join('\n');
    document.head.appendChild(style);
    return () => { style.remove(); };
  }, []);

  // Auto-flip body side when category changes and none of its slugs are visible
  useEffect(() => {
    if (!categoryHighlightSlugs || categoryHighlightSlugs.length === 0) return;

    const hasVisibleSlug = categoryHighlightSlugs.some((slug) => {
      const vis = SLUG_VISIBILITY[slug];
      return vis === 'both' || vis === bodySide;
    });

    if (!hasVisibleSlug) {
      setBodySide(bodySide === 'front' ? 'back' : 'front');
    }
  }, [categoryHighlightSlugs]);

  const handleMusclePress = useCallback((slug: Slug) => {
    const exerciseMuscles = bodyHighlighterToExerciseDb[slug];
    if (!exerciseMuscles || exerciseMuscles.length === 0) return;

    if (selectedMuscle === slug) {
      setSelectedMuscle(null);
    } else {
      setSelectedMuscle(slug);
      onMuscleSelect?.(exerciseMuscles);
    }
  }, [selectedMuscle, setSelectedMuscle, onMuscleSelect]);

  return (
    <View style={styles.container} onLayout={onContainerLayout} nativeID="bodymap-container">
        <View style={[styles.bodyWrapper, { width: actualW, height: bodyH }]}>
          <BodyMapSvg
            side={bodySide}
            width={actualW}
            height={bodyH}
            highlightedMuscles={highlightedMuscles}
            onMusclePress={handleMusclePress}
          />
          {renderLabels?.(actualW, bodyH)}
        </View>
      {/* Button row: flip toggle + optional extras */}
      <View style={styles.buttonRow}>
        <AnimatedButton
          style={[styles.toggleButton, { backgroundColor: Colors[colorScheme].tint }]}
          onPress={toggleBodySide}
          haptic="light"
        >
          <Text style={styles.toggleText}>
            {bodySide === 'front' ? 'Show Back' : 'Show Front'}
          </Text>
        </AnimatedButton>
        {extraButtons}
      </View>
      {selectedMuscle && (
        <MotiView
          from={{ opacity: 0, translateY: -8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <Text style={[styles.selectedLabel, { color: Colors[colorScheme].text }]}>
            Selected: {selectedMuscle.replace(/-/g, ' ')}
          </Text>
        </MotiView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  bodyWrapper: {
    position: 'relative',
    maxWidth: MAX_BODY_W,
    alignSelf: 'center',
    overflow: 'visible',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  toggleButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radii.xl,
  },
  toggleText: {
    color: '#fff',
    ...typography.buttonSmall,
  },
  selectedLabel: {
    marginTop: spacing.sm,
    ...typography.bodySmall,
    textTransform: 'capitalize',
  },
});
