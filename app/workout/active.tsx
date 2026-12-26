import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ExerciseLogSection } from '@/components/ExerciseLogSection';
import { Skeleton } from '@/components/SkeletonLoader';
import { useColorScheme } from '@/components/useColorScheme';
import { WorkoutTimer } from '@/components/WorkoutTimer';
import Colors from '@/constants/Colors';
import { layout, radii, spacing, typography } from '@/constants/Theme';
import { useActiveWorkout } from '@/hooks/useWorkouts';

export default function ActiveWorkoutScreen() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const {
    session,
    logGroups,
    loading,
    isActive,
    startTime,
    refreshLogs,
    addSet,
    updateSet,
    removeSet,
    updateName,
    completeWorkout,
    discardWorkout,
  } = useActiveWorkout();

  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [showFinishDialog, setShowFinishDialog] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [notes, setNotes] = useState('');
  const [finishing, setFinishing] = useState(false);

  const handleFinish = useCallback(async () => {
    setFinishing(true);
    const completed = await completeWorkout(notes.trim() || null);
    setFinishing(false);
    setShowFinishDialog(false);
    if (completed) {
      router.replace({ pathname: '/workout/[id]', params: { id: completed.id } });
    } else {
      router.back();
    }
  }, [completeWorkout, notes]);

  const handleDiscard = useCallback(async () => {
    setShowDiscardDialog(false);
    await discardWorkout();
    router.back();
  }, [discardWorkout]);

  const confirmDiscard = () => {
    if (Platform.OS === 'web') {
      if (confirm('Discard this workout? All logged data will be lost.')) {
        handleDiscard();
      }
    } else {
      setShowDiscardDialog(true);
    }
  };

  const startEditName = () => {
    setNameValue(session?.name ?? '');
    setEditingName(true);
  };

  const commitName = async () => {
    setEditingName(false);
    if (nameValue.trim() && nameValue.trim() !== session?.name) {
      await updateName(nameValue.trim());
    }
  };

  const handleUpdateSet = useCallback(
    (logId: string, updates: { reps?: number | null; weight?: number | null; isCompleted?: boolean }) => {
      updateSet(logId, updates);
    },
    [updateSet]
  );

  const handleRemoveSet = useCallback(
    (logId: string) => {
      removeSet(logId);
    },
    [removeSet]
  );

  const handleAddSet = useCallback(
    (exerciseId: string) => {
      addSet(exerciseId);
    },
    [addSet]
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, padding: layout.screenPadding }]}>
        <Skeleton width="50%" height={32} radius={6} style={{ marginBottom: spacing.sm }} />
        <Skeleton width="30%" height={22} radius={6} style={{ marginBottom: spacing.xl }} />
        <Skeleton width="100%" height={120} radius={radii.md} style={{ marginBottom: spacing.sm }} />
        <Skeleton width="100%" height={120} radius={radii.md} />
      </View>
    );
  }

  if (!isActive || !session) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: c.background }]}>
        <Ionicons name="barbell-outline" size={48} color={c.tertiaryText} />
        <Text style={[typography.body, { color: c.secondaryText, marginTop: spacing.md }]}>
          No active workout
        </Text>
        <AnimatedButton
          onPress={() => router.back()}
          haptic="light"
          style={[styles.backButton, { backgroundColor: c.primary }]}
        >
          <Text style={[typography.button, { color: c.buttonText }]}>Go Back</Text>
        </AnimatedButton>
      </View>
    );
  }

  const completedSets = logGroups.reduce(
    (sum, g) => sum + g.sets.filter((s) => s.isCompleted).length,
    0
  );
  const totalSets = logGroups.reduce((sum, g) => sum + g.sets.length, 0);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: c.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ConfirmDialog
        visible={showDiscardDialog}
        title="Discard Workout"
        message="All logged data will be lost. Are you sure?"
        confirmLabel="Discard"
        destructive
        onConfirm={handleDiscard}
        onCancel={() => setShowDiscardDialog(false)}
      />

      <ConfirmDialog
        visible={showFinishDialog}
        title="Finish Workout"
        message={`Complete workout with ${completedSets}/${totalSets} sets done?`}
        confirmLabel={finishing ? 'Saving...' : 'Finish'}
        onConfirm={handleFinish}
        onCancel={() => setShowFinishDialog(false)}
      />

      <FlatList
        data={logGroups}
        keyExtractor={(item) => item.exerciseId}
        renderItem={({ item }) => (
          <ExerciseLogSection
            group={item}
            onUpdateSet={handleUpdateSet}
            onRemoveSet={handleRemoveSet}
            onAddSet={handleAddSet}
            editable
          />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            {/* Workout name */}
            {editingName ? (
              <TextInput
                style={[
                  styles.nameInput,
                  { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border },
                ]}
                value={nameValue}
                onChangeText={setNameValue}
                onBlur={commitName}
                onSubmitEditing={commitName}
                autoFocus
                placeholder="Workout name"
                placeholderTextColor={c.tertiaryText}
              />
            ) : (
              <AnimatedButton onPress={startEditName} haptic="light">
                <Text style={[styles.workoutName, { color: c.text }]}>
                  {session.name}
                </Text>
              </AnimatedButton>
            )}

            {/* Timer */}
            <WorkoutTimer startTimeMs={startTime} size="large" />

            {/* Progress */}
            <Text style={[styles.progressText, { color: c.secondaryText }]}>
              {completedSets} / {totalSets} sets completed
              {logGroups.length > 0 ? ` · ${logGroups.length} exercise${logGroups.length !== 1 ? 's' : ''}` : ''}
            </Text>

            {/* Section header */}
            {logGroups.length > 0 && (
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: c.text }]}>
                  Exercises
                </Text>
              </View>
            )}
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {/* Add Exercise button */}
            <AnimatedButton
              onPress={() =>
                router.push({
                  pathname: '/workout/add-exercise',
                  params: { sessionId: session.id },
                })
              }
              haptic="light"
              style={[styles.addExerciseButton, { borderColor: c.primary }]}
            >
              <Ionicons name="add" size={20} color={c.primary} />
              <Text style={[styles.addExerciseText, { color: c.primary }]}>
                Add Exercise
              </Text>
            </AnimatedButton>

            {/* Notes */}
            <TextInput
              style={[
                styles.notesInput,
                { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border },
              ]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Workout notes (optional)..."
              placeholderTextColor={c.tertiaryText}
              multiline
            />

            {/* Action buttons */}
            <View style={styles.actionButtons}>
              <AnimatedButton
                onPress={confirmDiscard}
                haptic="medium"
                style={[styles.discardButton, { borderColor: c.destructive }]}
              >
                <Ionicons name="trash-outline" size={18} color={c.destructive} />
                <Text style={[styles.discardText, { color: c.destructive }]}>Discard</Text>
              </AnimatedButton>

              <AnimatedButton
                onPress={() => setShowFinishDialog(true)}
                haptic="medium"
                style={[styles.finishButton, { backgroundColor: c.success }]}
              >
                <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                <Text style={[styles.finishText, { color: '#fff' }]}>Finish Workout</Text>
              </AnimatedButton>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="barbell-outline" size={40} color={c.tertiaryText} />
            <Text style={[styles.emptyText, { color: c.tertiaryText }]}>
              No exercises yet
            </Text>
            <Text style={[styles.emptySubtext, { color: c.tertiaryText }]}>
              Tap &quot;Add Exercise&quot; to get started
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  listContent: {
    paddingBottom: spacing['4xl'],
  },
  header: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    alignItems: 'center',
    gap: spacing.sm,
  },
  workoutName: {
    ...typography.heading2,
    textAlign: 'center',
  },
  nameInput: {
    ...typography.heading2,
    textAlign: 'center',
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.sm,
    width: '100%',
  },
  progressText: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  sectionHeader: {
    width: '100%',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    ...typography.heading3,
  },
  footer: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  addExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  addExerciseText: {
    ...typography.bodySemibold,
  },
  notesInput: {
    ...typography.body,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  discardButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  discardText: {
    ...typography.buttonSmall,
  },
  finishButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  finishText: {
    ...typography.button,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
    gap: spacing.sm,
  },
  emptyText: {
    ...typography.heading3,
  },
  emptySubtext: {
    ...typography.bodySmall,
  },
  backButton: {
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    marginTop: spacing.lg,
  },
});
