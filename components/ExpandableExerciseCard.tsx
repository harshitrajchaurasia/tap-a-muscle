import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { FavoriteButton } from '@/components/AnimatedPressable';
import { ExerciseImage } from '@/components/ExerciseImage';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import type { ColorPalette } from '@/constants/Colors';
import { layout, radii, shadows, spacing, typography } from '@/constants/Theme';
import type { Exercise } from '@/db/queries';

interface ExpandableExerciseCardProps {
  exercise: Exercise;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  variant?: 'compact' | 'wide';
}

const EXPAND_DURATION = 300;

/** Expanded detail content — extracted so it can be rendered in both the
 *  visible area and the off-screen measurer without duplication. */
function ExpandedContent({ exercise, c, isWide }: { exercise: Exercise; c: ColorPalette; isWide: boolean }) {
  return (
    <View style={[styles.expandedContent, { borderTopColor: c.border }]}>
      {exercise.images.length > 0 && (
        <View style={styles.section}>
          <ExerciseImage images={exercise.images} mode="carousel" height={isWide ? 220 : 180} />
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: c.text }]}>Muscles it trains</Text>
        <View style={styles.muscleList}>
          {exercise.primaryMuscles.map((muscle) => (
            <Text
              key={muscle}
              style={[styles.muscleChip, { backgroundColor: c.primaryMuscleBg, color: c.primaryMuscleText }]}
            >
              {muscle}
            </Text>
          ))}
        </View>
      </View>

      {exercise.secondaryMuscles.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Also helps</Text>
          <View style={styles.muscleList}>
            {exercise.secondaryMuscles.map((muscle) => (
              <Text
                key={muscle}
                style={[styles.muscleChip, { backgroundColor: c.secondaryMuscleBg, color: c.secondaryMuscleText }]}
              >
                {muscle}
              </Text>
            ))}
          </View>
        </View>
      )}

      {exercise.instructions.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>How to do it</Text>
          {exercise.instructions.map((step, index) => (
            <View key={index} style={styles.instructionStep}>
              <Text style={[styles.stepNumber, { color: c.tint }]}>{index + 1}.</Text>
              <Text style={[styles.stepText, { color: c.text }]}>{step}</Text>
            </View>
          ))}
        </View>
      )}

      <Pressable
        onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
        style={[styles.fullDetailsBtn, { backgroundColor: c.primaryLight }]}
        accessibilityLabel={`View full details for ${exercise.name}`}
        accessibilityRole="link"
      >
        <Text style={[styles.fullDetailsText, { color: c.primary }]}>Open full page</Text>
        <Ionicons name="arrow-forward" size={16} color={c.primary} />
      </Pressable>
    </View>
  );
}

export function ExpandableExerciseCard({
  exercise,
  isFavorite,
  onToggleFavorite,
  isExpanded,
  onToggleExpand,
  variant = 'compact',
}: ExpandableExerciseCardProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const shadow = shadows[colorScheme].card;
  const isWide = variant === 'wide';

  // Animated height for the expandable section
  const [contentHeight, setContentHeight] = useState(0);
  const animatedHeight = useSharedValue(0);
  const animatedOpacity = useSharedValue(0);
  const chevronRotation = useSharedValue(0);

  // Drive animations when isExpanded changes
  useEffect(() => {
    const target = isExpanded ? 1 : 0;
    animatedHeight.value = withTiming(target, { duration: EXPAND_DURATION });
    animatedOpacity.value = withTiming(target, { duration: EXPAND_DURATION });
    chevronRotation.value = withTiming(isExpanded ? 180 : 0, { duration: EXPAND_DURATION });
  }, [isExpanded]);

  const expandStyle = useAnimatedStyle(() => {
    if (contentHeight === 0) {
      // Not yet measured — show nothing (first render)
      return { height: 0, opacity: 0, overflow: 'hidden' as const };
    }
    return {
      height: animatedHeight.value * contentHeight,
      opacity: animatedOpacity.value,
      overflow: 'hidden' as const,
    };
  });

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  const onContentLayout = useCallback(
    (e: { nativeEvent: { layout: { height: number } } }) => {
      const h = e.nativeEvent.layout.height;
      if (h > 0 && h !== contentHeight) {
        setContentHeight(h);
      }
    },
    [contentHeight],
  );

  return (
    <View
      style={[
        styles.card,
        isWide && styles.cardWide,
        shadow,
        {
          backgroundColor: c.card,
          borderColor: isExpanded ? c.primary : c.border,
          borderWidth: isExpanded ? 1.5 : 1,
        },
      ]}
    >
      {/* Collapsed header — always visible */}
      <Pressable
        onPress={onToggleExpand}
        style={[styles.header, isWide && styles.headerWide]}
        accessibilityLabel={`${exercise.name}, ${exercise.primaryMuscles.join(', ')}. Tap to ${isExpanded ? 'collapse' : 'expand'}`}
        accessibilityRole="button"
      >
        <ExerciseImage images={exercise.images} mode="thumbnail" height={isWide ? 80 : 56} />
        <View style={styles.content}>
          <Text style={[styles.name, isWide && styles.nameWide, { color: c.text }]}>
            {exercise.name}
          </Text>
          <View style={styles.tags}>
            {exercise.level && (
              <Text style={[styles.tag, isWide && styles.tagWide, { backgroundColor: c.levelTagBg, color: c.levelTagText }]}>{exercise.level}</Text>
            )}
            {exercise.equipment && (
              <Text style={[styles.tag, isWide && styles.tagWide, { backgroundColor: c.equipmentTagBg, color: c.equipmentTagText }]}>{exercise.equipment}</Text>
            )}
            {exercise.category && (
              <Text style={[styles.tag, isWide && styles.tagWide, { backgroundColor: c.categoryTagBg, color: c.categoryTagText }]}>{exercise.category}</Text>
            )}
          </View>
          <Text
            style={[styles.muscles, isWide && styles.musclesWide, { color: c.secondaryText }]}
            numberOfLines={1}
          >
            {exercise.primaryMuscles.join(', ')}
          </Text>
        </View>
        <View style={styles.rightActions}>
          {onToggleFavorite && (
            <FavoriteButton
              isFavorite={!!isFavorite}
              onToggle={onToggleFavorite}
              size={isWide ? 26 : 22}
            />
          )}
          <Animated.View style={chevronStyle}>
            <Ionicons name="chevron-down" size={18} color={c.tertiaryText} />
          </Animated.View>
        </View>
      </Pressable>

      {/* Expandable detail section */}
      <Animated.View style={expandStyle}>
        <View pointerEvents={isExpanded ? 'auto' : 'none'}>
          <ExpandedContent exercise={exercise} c={c} isWide={isWide} />
        </View>
      </Animated.View>

      {/* Hidden measurer — always rendered to get height before first expand */}
      {contentHeight === 0 && (
        <View
          style={styles.measurer}
          onLayout={onContentLayout}
          pointerEvents="none"
        >
          <ExpandedContent exercise={exercise} c={c} isWide={isWide} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: layout.cardMarginH,
    marginVertical: layout.cardMarginV,
    borderRadius: layout.cardRadius,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardWide: {
    marginVertical: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  headerWide: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  content: {
    flex: 1,
  },
  name: {
    ...typography.bodySemibold,
    marginBottom: spacing.xs,
  },
  nameWide: {
    fontSize: 18,
    lineHeight: 24,
    marginBottom: spacing.sm,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.xs,
  },
  tag: {
    ...typography.tag,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: spacing.sm,
    overflow: 'hidden',
    textTransform: 'capitalize',
  },
  tagWide: {
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  muscles: {
    ...typography.label,
    textTransform: 'capitalize',
  },
  musclesWide: {
    fontSize: 15,
    lineHeight: 20,
  },
  rightActions: {
    alignItems: 'center',
    gap: spacing.sm,
  },

  // Measurer — absolutely positioned off-screen so it doesn't affect layout
  measurer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
  expandedContent: {
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.heading3,
    fontSize: 15,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  muscleList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  muscleChip: {
    ...typography.label,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.lg,
    overflow: 'hidden',
    textTransform: 'capitalize',
  },
  instructionStep: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
    paddingRight: spacing.lg,
  },
  stepNumber: {
    ...typography.bodyMedium,
    fontWeight: '700',
    marginRight: spacing.sm,
    minWidth: spacing['2xl'],
  },
  stepText: {
    ...typography.bodySmall,
    flex: 1,
  },
  fullDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.sm,
    marginTop: spacing.xs,
  },
  fullDetailsText: {
    ...typography.buttonSmall,
  },
});
