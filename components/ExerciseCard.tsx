import { AnimatedButton, FavoriteButton } from '@/components/AnimatedPressable';
import { ExerciseImage } from '@/components/ExerciseImage';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { layout, shadows, spacing, typography } from '@/constants/Theme';
import type { Exercise } from '@/db/queries';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

interface ExerciseCardProps {
  exercise: Exercise;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  /** 'compact' (default) for mobile, 'wide' for desktop results panel */
  variant?: 'compact' | 'wide';
}

export function ExerciseCard({ exercise, isFavorite, onToggleFavorite, variant = 'compact' }: ExerciseCardProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const shadow = shadows[colorScheme].card;
  const isWide = variant === 'wide';

  return (
    <AnimatedButton
      onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
      style={[
        styles.card,
        isWide && styles.cardWide,
        shadow,
        { backgroundColor: c.card, borderColor: c.border },
      ]}
      haptic="light"
      accessibilityLabel={`${exercise.name}, ${exercise.primaryMuscles.join(', ')}`}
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
        {onToggleFavorite && (
          <FavoriteButton
            isFavorite={!!isFavorite}
            onToggle={onToggleFavorite}
            size={isWide ? 26 : 22}
          />
        )}
    </AnimatedButton>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    marginHorizontal: layout.cardMarginH,
    marginVertical: layout.cardMarginV,
    borderRadius: layout.cardRadius,
    borderWidth: 1,
  },
  cardWide: {
    padding: spacing.xl,
    marginVertical: spacing.sm,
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
  },
  tagWide: {
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  muscles: {
    ...typography.label,
  },
  musclesWide: {
    fontSize: 15,
    lineHeight: 20,
  },
});
