import { AnimatedButton } from '@/components/AnimatedPressable';
import { ExerciseImage } from '@/components/ExerciseImage';
import { SetLogHeader, SetLogRow } from '@/components/SetLogRow';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { layout, spacing, typography } from '@/constants/Theme';
import type { ExerciseLogGroup } from '@/db/queries';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

interface ExerciseLogSectionProps {
  group: ExerciseLogGroup;
  onUpdateSet: (
    logId: string,
    updates: { reps?: number | null; weight?: number | null; isCompleted?: boolean }
  ) => void;
  onRemoveSet: (logId: string) => void;
  onAddSet: (exerciseId: string) => void;
  /** Whether sets are editable. */
  editable?: boolean;
}

export function ExerciseLogSection({
  group,
  onUpdateSet,
  onRemoveSet,
  onAddSet,
  editable = true,
}: ExerciseLogSectionProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const ex = group.exercise;

  return (
    <View style={[styles.container, { backgroundColor: c.card, borderColor: c.border }]}>
      {/* Exercise header */}
      <AnimatedButton
        onPress={() => {
          if (ex) router.push({ pathname: '/exercise/[id]', params: { id: ex.id } });
        }}
        haptic="light"
        style={styles.header}
      >
        {ex && <ExerciseImage images={ex.images} mode="thumbnail" height={40} />}
        <View style={styles.headerInfo}>
          <Text style={[styles.exerciseName, { color: c.text }]} numberOfLines={1}>
            {ex?.name ?? 'Unknown exercise'}
          </Text>
          {ex && (
            <Text style={[styles.muscleText, { color: c.secondaryText }]} numberOfLines={1}>
              {ex.primaryMuscles.join(', ')}
            </Text>
          )}
        </View>
      </AnimatedButton>

      {/* Set log table */}
      <SetLogHeader editable={editable} />
      {group.sets.map((log) => (
        <SetLogRow
          key={log.id}
          log={log}
          onUpdate={onUpdateSet}
          onRemove={onRemoveSet}
          editable={editable}
        />
      ))}

      {/* Add set button */}
      {editable && (
        <AnimatedButton
          onPress={() => onAddSet(group.exerciseId)}
          haptic="light"
          style={styles.addSetButton}
        >
          <Ionicons name="add" size={16} color={c.primary} />
          <Text style={[styles.addSetText, { color: c.primary }]}>Add Set</Text>
        </AnimatedButton>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: layout.cardMarginH,
    marginVertical: spacing.xs,
    borderRadius: layout.cardRadius,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerInfo: {
    flex: 1,
  },
  exerciseName: {
    ...typography.bodySemibold,
    marginBottom: 2,
  },
  muscleText: {
    ...typography.caption,
  },
  addSetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e5ea',
  },
  addSetText: {
    ...typography.label,
  },
});
