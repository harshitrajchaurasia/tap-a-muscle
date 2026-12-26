import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ExerciseImage } from '@/components/ExerciseImage';
import { Skeleton, SkeletonLines } from '@/components/SkeletonLoader';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { layout, radii, spacing, typography } from '@/constants/Theme';
import type { RoutineExercise } from '@/db/queries';
import { useRoutineDetail, useRoutines } from '@/hooks/useRoutines';
import { useActiveWorkout } from '@/hooks/useWorkouts';

function ExerciseRow({
  item,
  onRemove,
  onUpdate,
}: {
  item: RoutineExercise;
  onRemove: (id: string) => void;
  onUpdate: (
    id: string,
    updates: { targetSets?: number | null; targetReps?: number | null; targetWeight?: number | null }
  ) => void;
}) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const ex = item.exercise;

  // Local state so we only write to DB on blur, not every keystroke
  const [localSets, setLocalSets] = useState(item.targetSets?.toString() ?? '');
  const [localReps, setLocalReps] = useState(item.targetReps?.toString() ?? '');
  const [localWeight, setLocalWeight] = useState(item.targetWeight?.toString() ?? '');

  const handleRemove = () => {
    if (Platform.OS === 'web') {
      if (confirm(`Remove "${ex?.name ?? 'exercise'}" from routine?`)) {
        onRemove(item.id);
      }
    } else {
      Alert.alert('Remove Exercise', `Remove "${ex?.name ?? 'exercise'}"?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => onRemove(item.id) },
      ]);
    }
  };

  const parseNum = (text: string): number | null => {
    const n = parseFloat(text.replace(',', '.'));
    return isNaN(n) ? null : n;
  };

  const whole = (text: string) => {
    const n = parseNum(text);
    return n === null ? null : Math.round(n);
  };

  const commitSets = () => {
    const v = whole(localSets);
    if (v !== item.targetSets) onUpdate(item.id, { targetSets: v });
  };
  const commitReps = () => {
    const v = whole(localReps);
    if (v !== item.targetReps) onUpdate(item.id, { targetReps: v });
  };
  const commitWeight = () => {
    const v = parseNum(localWeight);
    if (v !== item.targetWeight) onUpdate(item.id, { targetWeight: v });
  };

  const inputColors = { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border };

  return (
    <View
      style={[
        styles.exerciseRow,
        { backgroundColor: c.card, borderColor: c.border },
      ]}
    >
      <View style={styles.exerciseHeader}>
        {ex && <ExerciseImage images={ex.images} mode="thumbnail" height={44} />}
        <View style={styles.exerciseInfo}>
          <Text
            style={[styles.exerciseName, { color: c.text }]}
            numberOfLines={1}
          >
            {ex?.name ?? 'Unknown exercise'}
          </Text>
          {ex && (
            <Text
              style={[styles.exerciseMuscles, { color: c.secondaryText }]}
              numberOfLines={1}
            >
              {ex.primaryMuscles.join(', ')}
            </Text>
          )}
        </View>
        <AnimatedButton
          onPress={handleRemove}
          hitSlop={8}
          style={styles.removeButton}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${ex?.name ?? 'exercise'}`}
          haptic="light"
        >
          <Ionicons name="close-circle" size={22} color={c.destructive} />
        </AnimatedButton>
      </View>

      {/* Sets / Reps / Weight inline editors — saved on blur */}
      <View style={styles.targetsRow}>
        <View style={styles.targetField}>
          <Text style={[styles.targetLabel, { color: c.tertiaryText }]}>
            Sets
          </Text>
          <TextInput
            style={[styles.targetInput, inputColors]}
            value={localSets}
            onChangeText={setLocalSets}
            onBlur={commitSets}
            keyboardType="number-pad"
            placeholder="—"
            placeholderTextColor={c.tertiaryText}
            accessibilityLabel="Target sets"
          />
        </View>
        <View style={styles.targetField}>
          <Text style={[styles.targetLabel, { color: c.tertiaryText }]}>
            Reps
          </Text>
          <TextInput
            style={[styles.targetInput, inputColors]}
            value={localReps}
            onChangeText={setLocalReps}
            onBlur={commitReps}
            keyboardType="number-pad"
            placeholder="—"
            placeholderTextColor={c.tertiaryText}
            accessibilityLabel="Target reps"
          />
        </View>
        <View style={styles.targetField}>
          <Text style={[styles.targetLabel, { color: c.tertiaryText }]}>
            Weight, kg or lb
          </Text>
          <TextInput
            style={[styles.targetInput, inputColors]}
            value={localWeight}
            onChangeText={setLocalWeight}
            onBlur={commitWeight}
            keyboardType="decimal-pad"
            placeholder="—"
            placeholderTextColor={c.tertiaryText}
            accessibilityLabel="Target weight"
          />
        </View>
      </View>
    </View>
  );
}

export default function RoutineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const {
    routine,
    exercises,
    loading,
    refresh,
    update,
    removeExercise,
    updateExercise,
  } = useRoutineDetail(id ?? null);
  const { isActive, startWorkout } = useActiveWorkout();
  const [startingWorkout, setStartingWorkout] = useState(false);

  const { remove: deleteRoutine } = useRoutines();
  const [showDelete, setShowDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Refresh when screen gains focus (e.g. after adding exercises)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const startEditing = () => {
    if (!routine) return;
    setEditName(routine.name);
    setEditDescription(routine.description ?? '');
    setEditing(true);
  };

  const saveEdit = async () => {
    if (!editName.trim()) return;
    await update({ name: editName.trim(), description: editDescription.trim() || null });
    setEditing(false);
  };

  const cancelEdit = () => setEditing(false);

  const handleUpdateExercise = useCallback(
    (routineExerciseId: string, updates: { targetSets?: number | null; targetReps?: number | null; targetWeight?: number | null }) => {
      updateExercise(routineExerciseId, updates);
    },
    [updateExercise]
  );

  const handleRemoveExercise = useCallback(
    (routineExerciseId: string) => {
      removeExercise(routineExerciseId);
    },
    [removeExercise]
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, padding: layout.screenPadding }]}>
        <Skeleton width="50%" height={22} radius={6} style={{ marginBottom: spacing.sm }} />
        <SkeletonLines lines={2} />
        <View style={{ marginTop: spacing.xl }}>
          <Skeleton width="100%" height={80} radius={radii.md} style={{ marginBottom: spacing.sm }} />
          <Skeleton width="100%" height={80} radius={radii.md} style={{ marginBottom: spacing.sm }} />
        </View>
      </View>
    );
  }

  if (!routine) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: c.background }]}>
        <Text style={[typography.body, { color: c.secondaryText }]}>Routine not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ConfirmDialog
        visible={showDelete}
        title="Delete Routine"
        message={`Delete "${routine.name}"? Workouts you already did stay in your log.`}
        confirmLabel="Delete"
        destructive
        onConfirm={async () => {
          setShowDelete(false);
          await deleteRoutine(routine.id);
          router.dismissTo('/workouts');
        }}
        onCancel={() => setShowDelete(false)}
      />
      <FlatList
        data={exercises}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ExerciseRow
            item={item}
            onRemove={handleRemoveExercise}
            onUpdate={handleUpdateExercise}
          />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            {editing ? (
              <View style={styles.editSection}>
                <TextInput
                  style={[
                    styles.editInput,
                    { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border },
                  ]}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Routine name"
                  placeholderTextColor={c.tertiaryText}
                />
                <TextInput
                  style={[
                    styles.editInput,
                    styles.editTextArea,
                    { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border },
                  ]}
                  value={editDescription}
                  onChangeText={setEditDescription}
                  placeholder="Description (optional)"
                  placeholderTextColor={c.tertiaryText}
                  multiline
                />
                <View style={styles.editButtons}>
                  <AnimatedButton onPress={cancelEdit} style={styles.cancelButton} haptic="light">
                    <Text style={[styles.cancelButtonText, { color: c.destructive }]}>Cancel</Text>
                  </AnimatedButton>
                  <AnimatedButton
                    onPress={saveEdit}
                    style={[
                      styles.saveSmallButton,
                      { backgroundColor: c.primary },
                      !editName.trim() && { opacity: 0.5 },
                    ]}
                    disabled={!editName.trim()}
                    haptic="light"
                  >
                    <Text style={[styles.saveSmallButtonText, { color: c.buttonText }]}>Save</Text>
                  </AnimatedButton>
                </View>
              </View>
            ) : (
              <>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.routineTitle, { color: c.text }]}
                    numberOfLines={2}
                  >
                    {routine.name}
                  </Text>
                  <AnimatedButton onPress={startEditing} hitSlop={8} haptic="light">
                    <Text style={[styles.editLink, { color: c.tint }]}>Edit</Text>
                  </AnimatedButton>
                </View>
                {routine.description ? (
                  <Text style={[styles.routineDescription, { color: c.secondaryText }]}>
                    {routine.description}
                  </Text>
                ) : null}

                {/* Start Workout button */}
                {exercises.length > 0 && (
                  <AnimatedButton
                    onPress={async () => {
                      if (isActive) return router.push('/workout/active');
                      if (startingWorkout) return;
                      setStartingWorkout(true);
                      try {
                        await startWorkout(routine.name, routine.id);
                        router.push('/workout/active');
                      } finally {
                        setStartingWorkout(false);
                      }
                    }}
                    disabled={startingWorkout}
                    haptic="medium"
                    style={[
                      styles.startWorkoutButton,
                      { backgroundColor: c.success },
                      startingWorkout && { opacity: 0.5 },
                    ]}
                  >
                    <Ionicons name="play" size={18} color="#fff" />
                    <Text style={styles.startWorkoutText}>
                      {isActive ? 'Back to your workout' : startingWorkout ? 'Starting...' : 'Start Workout'}
                    </Text>
                  </AnimatedButton>
                )}
              </>
            )}

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: c.text }]}>
                Exercises ({exercises.length})
              </Text>
              <AnimatedButton
                onPress={() => router.push({ pathname: '/routine/add-exercise', params: { routineId: routine.id } })}
                style={[styles.addButton, { backgroundColor: c.primary }]}
                haptic="light"
              >
                <Ionicons name="add" size={16} color={c.buttonText} />
                <Text style={[styles.addButtonText, { color: c.buttonText }]}>Add</Text>
              </AnimatedButton>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyExercises}>
            <Text style={[styles.emptyText, { color: c.tertiaryText }]}>
              No exercises added yet.{'\n'}Tap &quot;+ Add&quot; to get started.
            </Text>
          </View>
        }
        ListFooterComponent={
          <AnimatedButton onPress={() => setShowDelete(true)} style={styles.deleteButton} haptic="light">
            <Text style={[styles.cancelButtonText, { color: c.destructive }]}>Delete this routine</Text>
          </AnimatedButton>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: spacing['4xl'],
  },
  header: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: layout.screenPadding,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  routineTitle: {
    ...typography.heading2,
    flex: 1,
    marginRight: spacing.md,
  },
  routineDescription: {
    ...typography.bodyMedium,
    marginTop: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.heading3,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.sm,
  },
  addButtonText: {
    ...typography.label,
  },
  exerciseRow: {
    marginHorizontal: layout.cardMarginH,
    marginVertical: spacing.xs,
    borderRadius: layout.cardRadius,
    borderWidth: 1,
    padding: spacing.md,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseInfo: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  editLink: {
    ...typography.bodyMedium,
  },
  exerciseName: {
    ...typography.label,
    marginBottom: 2,
  },
  exerciseMuscles: {
    ...typography.caption,
  },
  removeButton: {
    padding: spacing.xs + 2,
  },
  targetsRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
    marginTop: spacing.sm + 2,
  },
  targetField: {
    flex: 1,
  },
  targetLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  targetInput: {
    ...typography.bodyMedium,
    padding: spacing.sm,
    borderRadius: radii.sm,
    borderWidth: 1,
    minWidth: 0,
    width: '100%',
    textAlign: 'center',
  },
  emptyExercises: {
    paddingVertical: spacing['4xl'],
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    textAlign: 'center',
  },
  // Edit mode
  editSection: {
    gap: spacing.sm + 2,
  },
  editInput: {
    ...typography.body,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  editTextArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  editButtons: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
    justifyContent: 'flex-end',
  },
  cancelButton: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
  },
  cancelButtonText: {
    ...typography.bodyMedium,
  },
  deleteButton: {
    alignSelf: 'center',
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  saveSmallButton: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
  },
  saveSmallButtonText: {
    ...typography.label,
  },
  startWorkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  startWorkoutText: {
    ...typography.button,
    color: '#fff',
  },
});
