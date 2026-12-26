import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    FlatList,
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
import { formatElapsed } from '@/components/WorkoutTimer';
import Colors from '@/constants/Colors';
import { layout, radii, spacing, typography } from '@/constants/Theme';
import { useWorkoutDetail } from '@/hooks/useWorkouts';

function formatDate(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatVolume(volume: number): string {
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}k`;
  return volume.toLocaleString();
}

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const { session, logGroups, loading, updateNotes, remove } = useWorkoutDetail(id ?? null);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState('');

  const handleDelete = useCallback(async () => {
    setShowDeleteDialog(false);
    await remove();
    router.back();
  }, [remove]);

  const startEditNotes = () => {
    setNotesValue(session?.notes ?? '');
    setEditingNotes(true);
  };

  const commitNotes = async () => {
    setEditingNotes(false);
    await updateNotes(notesValue.trim() || null);
  };

  // No-op handlers for read-only ExerciseLogSection
  const noop = useCallback(() => {}, []);
  const noopStr = useCallback((_: string) => {}, []);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, padding: layout.screenPadding }]}>
        <Skeleton width="60%" height={24} radius={6} style={{ marginBottom: spacing.sm }} />
        <Skeleton width="40%" height={16} radius={6} style={{ marginBottom: spacing.xl }} />
        <Skeleton width="100%" height={60} radius={radii.md} style={{ marginBottom: spacing.md }} />
        <Skeleton width="100%" height={120} radius={radii.md} />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: c.background }]}>
        <Text style={[typography.body, { color: c.secondaryText }]}>Workout not found</Text>
      </View>
    );
  }

  const completedSets = logGroups.reduce(
    (sum, g) => sum + g.sets.filter((s) => s.isCompleted).length,
    0
  );
  const totalSets = logGroups.reduce((sum, g) => sum + g.sets.length, 0);

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ConfirmDialog
        visible={showDeleteDialog}
        title="Delete Workout"
        message={`Delete "${session.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />

      <FlatList
        data={logGroups}
        keyExtractor={(item) => item.exerciseId}
        renderItem={({ item }) => (
          <ExerciseLogSection
            group={item}
            onUpdateSet={noop as any}
            onRemoveSet={noopStr}
            onAddSet={noopStr}
            editable={false}
          />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            {/* Title & date */}
            <Text style={[styles.workoutName, { color: c.text }]}>
              {session.name}
            </Text>
            <Text style={[styles.dateText, { color: c.secondaryText }]}>
              {formatDate(session.startedAt)}
            </Text>

            {/* Stats cards */}
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: c.card, borderColor: c.border }]}>
                <Ionicons name="time-outline" size={20} color={c.primary} />
                <Text style={[styles.statValue, { color: c.text }]}>
                  {formatElapsed(session.totalDuration)}
                </Text>
                <Text style={[styles.statLabel, { color: c.tertiaryText }]}>Duration</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: c.card, borderColor: c.border }]}>
                <Ionicons name="barbell-outline" size={20} color={c.primary} />
                <Text style={[styles.statValue, { color: c.text }]}>
                  {session.exerciseCount}
                </Text>
                <Text style={[styles.statLabel, { color: c.tertiaryText }]}>Exercises</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: c.card, borderColor: c.border }]}>
                <Ionicons name="layers-outline" size={20} color={c.primary} />
                <Text style={[styles.statValue, { color: c.text }]}>
                  {completedSets}/{totalSets}
                </Text>
                <Text style={[styles.statLabel, { color: c.tertiaryText }]}>Sets</Text>
              </View>
              {session.totalVolume > 0 && (
                <View style={[styles.statCard, { backgroundColor: c.card, borderColor: c.border }]}>
                  <Ionicons name="trending-up-outline" size={20} color={c.primary} />
                  <Text style={[styles.statValue, { color: c.text }]}>
                    {formatVolume(session.totalVolume)}
                  </Text>
                  <Text style={[styles.statLabel, { color: c.tertiaryText }]}>Weight lifted</Text>
                </View>
              )}
            </View>

            {/* Notes */}
            <View style={styles.notesSection}>
              <View style={styles.notesHeader}>
                <Text style={[styles.sectionTitle, { color: c.text }]}>Notes</Text>
                <AnimatedButton onPress={startEditNotes} haptic="light">
                  <Text style={[styles.editLink, { color: c.tint }]}>
                    {session.notes ? 'Edit' : 'Add'}
                  </Text>
                </AnimatedButton>
              </View>
              {editingNotes ? (
                <View>
                  <TextInput
                    style={[
                      styles.notesInput,
                      { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border },
                    ]}
                    value={notesValue}
                    onChangeText={setNotesValue}
                    onBlur={commitNotes}
                    placeholder="Add workout notes..."
                    placeholderTextColor={c.tertiaryText}
                    multiline
                    autoFocus
                  />
                </View>
              ) : session.notes ? (
                <Text style={[styles.notesText, { color: c.secondaryText }]}>
                  {session.notes}
                </Text>
              ) : (
                <Text style={[styles.notesPlaceholder, { color: c.tertiaryText }]}>
                  No notes
                </Text>
              )}
            </View>

            {/* Exercise sections header */}
            {logGroups.length > 0 && (
              <Text style={[styles.sectionTitle, { color: c.text, marginTop: spacing.lg }]}>
                Exercises ({logGroups.length})
              </Text>
            )}
          </View>
        }
        ListFooterComponent={
          <View style={styles.footerActions}>
            <AnimatedButton
              onPress={() => setShowDeleteDialog(true)}
              haptic="medium"
              style={[styles.deleteButton, { borderColor: c.destructive }]}
            >
              <Ionicons name="trash-outline" size={18} color={c.destructive} />
              <Text style={[styles.deleteText, { color: c.destructive }]}>Delete Workout</Text>
            </AnimatedButton>
          </View>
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
  workoutName: {
    ...typography.heading1,
    marginBottom: spacing.xs,
  },
  dateText: {
    ...typography.bodySmall,
    marginBottom: spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    minWidth: '40%',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  statValue: {
    ...typography.heading2,
  },
  statLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notesSection: {
    marginBottom: spacing.sm,
  },
  notesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.heading3,
  },
  editLink: {
    ...typography.bodyMedium,
  },
  notesText: {
    ...typography.body,
  },
  notesPlaceholder: {
    ...typography.bodySmall,
    fontStyle: 'italic',
  },
  notesInput: {
    ...typography.body,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  footerActions: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing['2xl'],
    alignItems: 'center',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing['2xl'],
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  deleteText: {
    ...typography.buttonSmall,
  },
});
