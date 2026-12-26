import { useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { MotiView } from 'moti';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { FavoriteButton } from '@/components/AnimatedPressable';
import { ExerciseImage } from '@/components/ExerciseImage';
import { Skeleton, SkeletonLines } from '@/components/SkeletonLoader';
import { useColorScheme } from '@/components/useColorScheme';
import { YouTubeVideoCard } from '@/components/YouTubeVideoCard';
import Colors from '@/constants/Colors';
import { layout, radii, spacing, typography } from '@/constants/Theme';
import { getExerciseById, type Exercise } from '@/db/queries';
import { useFavorites } from '@/hooks/useFavorites';

function DetailSkeleton() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <View style={styles.content}>
        <Skeleton width="60%" height={28} radius={6} style={{ marginBottom: spacing.md }} />
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl }}>
          <Skeleton width={60} height={24} radius={radii.sm} />
          <Skeleton width={80} height={24} radius={radii.sm} />
          <Skeleton width={70} height={24} radius={radii.sm} />
        </View>
        <Skeleton width="100%" height={200} radius={radii.md} style={{ marginBottom: spacing.lg }} />
        <Skeleton width="40%" height={18} radius={4} style={{ marginBottom: spacing.md }} />
        <SkeletonLines lines={4} />
      </View>
    </View>
  );
}

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const db = useSQLiteContext();
  const { isFavorite, toggle: toggleFavorite } = useFavorites();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getExerciseById(db, id)
        .then(setExercise)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [db, id]);

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!exercise) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: c.background }]}>
        <Text style={[typography.body, { color: c.secondaryText }]}>Exercise not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: c.background }]}
      contentContainerStyle={styles.content}
    >
      <MotiView
        from={{ opacity: 0, translateY: 12 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 400 }}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: c.text }]}>{exercise.name}</Text>
          <FavoriteButton
            isFavorite={isFavorite(exercise.id)}
            onToggle={() => toggleFavorite(exercise.id)}
            size={28}
          />
        </View>

        {/* Tags */}
        <View style={styles.tags}>
          {exercise.level && <Text style={[styles.tag, { backgroundColor: c.levelTagBg, color: c.levelTagText }]}>{exercise.level}</Text>}
          {exercise.equipment && <Text style={[styles.tag, { backgroundColor: c.equipmentTagBg, color: c.equipmentTagText }]}>{exercise.equipment}</Text>}
          {exercise.category && <Text style={[styles.tag, { backgroundColor: c.categoryTagBg, color: c.categoryTagText }]}>{exercise.category}</Text>}
          {exercise.force && <Text style={[styles.tag, { backgroundColor: c.forceTagBg, color: c.forceTagText }]}>{exercise.force}</Text>}
          {exercise.mechanic && <Text style={[styles.tag, { backgroundColor: c.mechanicTagBg, color: c.mechanicTagText }]}>{exercise.mechanic}</Text>}
        </View>
      </MotiView>

      {/* Exercise Images */}
      {exercise.images.length > 0 && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 500, delay: 100 }}
        >
          <ExerciseImage images={exercise.images} mode="carousel" height={240} />
        </MotiView>
      )}

      {/* Video */}
      {exercise.youtubeId && <YouTubeVideoCard videoId={exercise.youtubeId} />}

      {/* Muscles */}
      <MotiView
        from={{ opacity: 0, translateY: 12 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 400, delay: 200 }}
      >
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Muscles it trains</Text>
          <View style={styles.muscleList}>
            {exercise.primaryMuscles.map((muscle) => (
              <Text key={muscle} style={[styles.muscleChip, { backgroundColor: c.primaryMuscleBg, color: c.primaryMuscleText }]}>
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
                <Text key={muscle} style={[styles.muscleChip, { backgroundColor: c.secondaryMuscleBg, color: c.secondaryMuscleText }]}>
                  {muscle}
                </Text>
              ))}
            </View>
          </View>
        )}
      </MotiView>

      {/* Instructions */}
      {exercise.instructions.length > 0 && (
        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 400, delay: 300 }}
        >
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>How to do it</Text>
            {exercise.instructions.map((step, index) => (
              <View key={index} style={styles.instructionStep}>
                <Text style={[styles.stepNumber, { color: c.tint }]}>
                  {index + 1}.
                </Text>
                <Text style={[styles.stepText, { color: c.text }]}>{step}</Text>
              </View>
            ))}
          </View>
        </MotiView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: layout.screenPadding,
    paddingBottom: spacing['4xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading1,
    flex: 1,
    marginRight: spacing.md,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  tag: {
    ...typography.captionMedium,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    borderRadius: 10,
    overflow: 'hidden',
    textTransform: 'capitalize',
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.heading3,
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
    marginBottom: spacing.md,
    paddingRight: spacing.lg,
  },
  stepNumber: {
    ...typography.bodyMedium,
    fontWeight: '700',
    marginRight: spacing.sm,
    minWidth: spacing['2xl'],
  },
  stepText: {
    ...typography.bodyMedium,
    flex: 1,
  },
});
