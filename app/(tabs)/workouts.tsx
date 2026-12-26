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
import Colors from '@/constants/Colors';
import { animation, layout, shadows, spacing, typography } from '@/constants/Theme';
import type { Routine } from '@/db/queries';
import { useRoutines } from '@/hooks/useRoutines';

function formatDate(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function RoutineCard({
  routine,
  onDelete,
}: {
  routine: Routine;
  onDelete: (id: string) => void;
}) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const shadow = shadows[colorScheme].card;
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleLongPress = () => {
    setShowDeleteConfirm(true);
  };

  return (
    <>
      <ConfirmDialog
        visible={showDeleteConfirm}
        title="Delete Routine"
        message={`Delete "${routine.name}"?`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          setShowDeleteConfirm(false);
          onDelete(routine.id);
        }}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    <AnimatedButton
      onPress={() => router.push({ pathname: '/routine/[id]', params: { id: routine.id } })}
      onLongPress={handleLongPress}
      style={[
        styles.card,
        shadow,
        { backgroundColor: c.card, borderColor: c.border },
      ]}
      haptic="light"
      accessibilityRole="button"
      accessibilityLabel={`${routine.name}. Long press to delete.`}
    >
      <View style={styles.cardContent}>
        <Text
          style={[styles.routineName, { color: c.text }]}
          numberOfLines={1}
        >
          {routine.name}
        </Text>
        {routine.description ? (
          <Text
            style={[styles.routineDescription, { color: c.secondaryText }]}
            numberOfLines={2}
          >
            {routine.description}
          </Text>
        ) : null}
        <Text style={[styles.routineDate, { color: c.tertiaryText }]}>
          Updated {formatDate(routine.updatedAt)}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={c.tertiaryText} />
    </AnimatedButton>
    </>
  );
}

export default function WorkoutsScreen() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const { routines, loading, refresh, createStarter, remove } = useRoutines();
  const [adding, setAdding] = useState(false);

  const addStarter = async () => {
    setAdding(true);
    const routine = await createStarter().finally(() => setAdding(false));
    router.push({ pathname: '/routine/[id]', params: { id: routine.id } });
  };

  // Refresh list whenever screen gets focus (e.g. after creating a routine)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <FlatList
        data={routines}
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
            <RoutineCard routine={item} onDelete={remove} />
          </MotiView>
        )}
        contentContainerStyle={routines.length === 0 ? styles.emptyList : styles.listContent}
        ListEmptyComponent={
          loading ? (
            <ExerciseCardSkeletonList count={3} />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="barbell-outline" size={48} color={c.tertiaryText} style={{ marginBottom: spacing.lg }} />
              <Text style={[styles.emptyText, { color: c.text }]}>
                No routines yet
              </Text>
              <Text style={[styles.emptySubtext, { color: c.tertiaryText }]}>
                A routine is a list of exercises you do together. Take a ready-made one, or tap + to build your own.
              </Text>
              <AnimatedButton
                onPress={addStarter}
                disabled={adding}
                style={[styles.starter, { backgroundColor: c.primary }]}
                haptic="medium"
                accessibilityRole="button"
              >
                <Text style={[styles.starterText, { color: c.buttonText }]}>Add a starter routine</Text>
              </AnimatedButton>
            </View>
          )
        }
      />

      {/* Floating Create Button */}
      <AnimatedButton
        onPress={() => router.push('/routine/create')}
        style={[styles.fab, shadows[colorScheme].elevated, { backgroundColor: c.primary }]}
        haptic="medium"
        pressScale={0.92}
        accessibilityRole="button"
        accessibilityLabel="Create new routine"
      >
        <Ionicons name="add" size={28} color={c.buttonText} />
      </AnimatedButton>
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
  },
  starter: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: layout.cardRadius,
  },
  starterText: { ...typography.button },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    marginHorizontal: layout.cardMarginH,
    marginVertical: layout.cardMarginV,
    borderRadius: layout.cardRadius,
    borderWidth: 1,
  },
  cardContent: {
    flex: 1,
  },
  routineName: {
    ...typography.bodySemibold,
    fontSize: 17,
    marginBottom: spacing.xs,
  },
  routineDescription: {
    ...typography.bodySmall,
    marginBottom: spacing.xs,
  },
  routineDate: {
    ...typography.caption,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing['2xl'],
    width: layout.fabSize,
    height: layout.fabSize,
    borderRadius: layout.fabSize / 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
