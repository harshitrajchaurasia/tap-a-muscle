import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { MotiView } from 'moti';
import { useCallback, useState } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ExerciseCardSkeletonList } from '@/components/ExerciseCardSkeleton';
import { useColorScheme } from '@/components/useColorScheme';
import { WorkoutSessionCard } from '@/components/WorkoutSessionCard';
import { WorkoutTimer } from '@/components/WorkoutTimer';
import Colors from '@/constants/Colors';
import { animation, layout, radii, shadows, spacing, typography } from '@/constants/Theme';
import { useActiveWorkout, useWorkoutHistory } from '@/hooks/useWorkouts';
import { useWorkoutStore } from '@/stores/workoutStore';

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const { sessions, loading, hasMore, refresh, loadMore, remove } = useWorkoutHistory();
  const { isActive, startTime, activeSessionName, startWorkout } = useActiveWorkout();
  const activeSessionId = useWorkoutStore((s) => s.activeSessionId);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteSessionName, setDeleteSessionName] = useState('');
  const [starting, setStarting] = useState(false);

  // Refresh when tab gains focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const handlePress = useCallback((id: string) => {
    router.push({ pathname: '/workout/[id]', params: { id } });
  }, []);

  const handleLongPress = useCallback(
    (id: string) => {
      const session = sessions.find((s) => s.id === id);
      setDeleteSessionName(session?.name ?? 'this workout');
      setDeleteId(id);
    },
    [sessions]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (deleteId) {
      await remove(deleteId);
      setDeleteId(null);
    }
  }, [deleteId, remove]);

  const handleStartWorkout = useCallback(async () => {
    if (starting) return;
    setStarting(true);
    try {
      await startWorkout('Workout');
      router.push('/workout/active');
    } finally {
      setStarting(false);
    }
  }, [startWorkout, starting]);

  const handleResumeWorkout = useCallback(() => {
    router.push('/workout/active');
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ConfirmDialog
        visible={deleteId !== null}
        title="Delete Workout"
        message={`Delete "${deleteSessionName}"? This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />

      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <MotiView
            from={{ opacity: 0, translateY: 16 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: 'timing',
              duration: 350,
              delay: Math.min(index, animation.maxStaggerItems) * animation.staggerDelay,
            }}
          >
            <WorkoutSessionCard
              session={item}
              onPress={handlePress}
              onLongPress={handleLongPress}
            />
          </MotiView>
        )}
        contentContainerStyle={sessions.length === 0 ? styles.emptyList : styles.listContent}
        onEndReached={hasMore ? loadMore : undefined}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          isActive ? (
            <AnimatedButton
              onPress={handleResumeWorkout}
              haptic="light"
              style={[
                styles.activeCard,
                shadows[colorScheme].card,
                { backgroundColor: c.workoutActiveBg, borderColor: c.workoutActiveBorder },
              ]}
            >
              <View style={styles.activeCardContent}>
                <View style={styles.activeIndicator}>
                  <View style={[styles.activeDot, { backgroundColor: c.workoutActive }]} />
                  <Text style={[styles.activeLabel, { color: c.workoutActive }]}>
                    In Progress
                  </Text>
                </View>
                <Text
                  style={[styles.activeTitle, { color: c.text }]}
                  numberOfLines={1}
                >
                  {activeSessionName ?? 'Workout'}
                </Text>
                <WorkoutTimer startTimeMs={startTime} size="compact" />
              </View>
              <Text style={[styles.resumeText, { color: c.workoutActive }]}>Resume</Text>
              <Ionicons name="chevron-forward" size={20} color={c.workoutActive} />
            </AnimatedButton>
          ) : null
        }
        ListEmptyComponent={
          loading ? (
            <ExerciseCardSkeletonList count={3} />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="time-outline"
                size={48}
                color={c.tertiaryText}
                style={{ marginBottom: spacing.lg }}
              />
              <Text style={[styles.emptyText, { color: c.text }]}>
                No workouts yet
              </Text>
              <Text style={[styles.emptySubtext, { color: c.tertiaryText }]}>
                Finished workouts are kept here, with every set you did. Start an empty one now, or open a routine under Workouts.
              </Text>
              <AnimatedButton
                onPress={handleStartWorkout}
                haptic="medium"
                style={[styles.startButton, { backgroundColor: c.primary }]}
              >
                <Ionicons name="play" size={18} color={c.buttonText} />
                <Text style={[styles.startButtonText, { color: c.buttonText }]}>
                  Start Workout
                </Text>
              </AnimatedButton>
            </View>
          )
        }
      />

      {/* FAB — Start Workout */}
      {!isActive && sessions.length > 0 && (
        <AnimatedButton
          onPress={handleStartWorkout}
          style={[styles.fab, shadows[colorScheme].elevated, { backgroundColor: c.primary }]}
          haptic="medium"
          pressScale={0.92}
          accessibilityRole="button"
          accessibilityLabel="Start new workout"
        >
          <Ionicons name="play" size={24} color={c.buttonText} />
        </AnimatedButton>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingTop: spacing.sm,
    paddingBottom: 80,
  },
  emptyList: {
    flex: 1,
  },
  // Active workout card
  activeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    marginHorizontal: layout.cardMarginH,
    marginVertical: spacing.sm,
    borderRadius: layout.cardRadius,
    borderWidth: 1.5,
  },
  activeCardContent: {
    flex: 1,
  },
  activeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeLabel: {
    ...typography.captionMedium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  activeTitle: {
    ...typography.bodySemibold,
    marginBottom: spacing.xs,
  },
  resumeText: {
    ...typography.buttonSmall,
    marginRight: spacing.xs,
  },
  // Empty state
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing['3xl'],
  },
  emptyText: {
    ...typography.heading3,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    ...typography.bodySmall,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  startButtonText: {
    ...typography.button,
  },
  // FAB
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: layout.fabSize,
    height: layout.fabSize,
    borderRadius: layout.fabSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
