import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { radii, spacing, typography } from '@/constants/Theme';
import type { ExerciseLog } from '@/db/queries';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

interface SetLogRowProps {
  log: ExerciseLog;
  onUpdate: (
    logId: string,
    updates: { reps?: number | null; weight?: number | null; isCompleted?: boolean }
  ) => void;
  onRemove: (logId: string) => void;
  /** Whether the row is editable (false for history view). */
  editable?: boolean;
}

export function SetLogRow({
  log,
  onUpdate,
  onRemove,
  editable = true,
}: SetLogRowProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  const [localWeight, setLocalWeight] = useState(log.weight?.toString() ?? '');
  const [localReps, setLocalReps] = useState(log.reps?.toString() ?? '');

  const parseNum = (text: string): number | null => {
    const n = parseFloat(text.replace(',', '.'));
    return isNaN(n) ? null : n;
  };

  const commitWeight = useCallback(() => {
    const v = parseNum(localWeight);
    if (v !== log.weight) onUpdate(log.id, { weight: v });
  }, [localWeight, log.weight, log.id, onUpdate]);

  const commitReps = useCallback(() => {
    const v = parseNum(localReps);
    if (v !== log.reps) onUpdate(log.id, { reps: v === null ? null : Math.round(v) });
  }, [localReps, log.reps, log.id, onUpdate]);

  const toggleComplete = useCallback(() => {
    onUpdate(log.id, { isCompleted: !log.isCompleted });
  }, [log.id, log.isCompleted, onUpdate]);

  const inputColors = { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border };

  return (
    <View
      style={[
        styles.row,
        log.isCompleted && { backgroundColor: c.workoutCompletedBg },
      ]}
    >
      {/* Set number */}
      <Text style={[styles.setNumber, { color: c.tertiaryText }]}>
        {log.setNumber}
      </Text>

      {/* Weight input */}
      <View style={styles.inputCol}>
        {editable ? (
          <TextInput
            style={[styles.input, inputColors]}
            value={localWeight}
            onChangeText={setLocalWeight}
            onBlur={commitWeight}
            keyboardType="decimal-pad"
            placeholder="—"
            placeholderTextColor={c.tertiaryText}
            accessibilityLabel={`Set ${log.setNumber} weight`}
          />
        ) : (
          <Text style={[styles.readonlyValue, { color: c.text }]}>
            {log.weight ?? '—'}
          </Text>
        )}
      </View>

      {/* Reps input */}
      <View style={styles.inputCol}>
        {editable ? (
          <TextInput
            style={[styles.input, inputColors]}
            value={localReps}
            onChangeText={setLocalReps}
            onBlur={commitReps}
            keyboardType="number-pad"
            placeholder="—"
            placeholderTextColor={c.tertiaryText}
            accessibilityLabel={`Set ${log.setNumber} reps`}
          />
        ) : (
          <Text style={[styles.readonlyValue, { color: c.text }]}>
            {log.reps ?? '—'}
          </Text>
        )}
      </View>

      {/* Complete toggle */}
      {editable ? (
        <AnimatedButton
          onPress={toggleComplete}
          hitSlop={6}
          style={styles.checkButton}
          haptic="light"
          accessibilityRole="checkbox"
          accessibilityLabel={`Mark set ${log.setNumber} ${log.isCompleted ? 'incomplete' : 'complete'}`}
        >
          <Ionicons
            name={log.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
            size={26}
            color={log.isCompleted ? c.success : c.tertiaryText}
          />
        </AnimatedButton>
      ) : (
        <View style={styles.checkButton}>
          <Ionicons
            name={log.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
            size={22}
            color={log.isCompleted ? c.success : c.tertiaryText}
          />
        </View>
      )}

      {/* Remove button (only in edit mode) */}
      {editable && (
        <AnimatedButton
          onPress={() => onRemove(log.id)}
          hitSlop={6}
          style={styles.removeBtn}
          haptic="light"
          accessibilityLabel={`Remove set ${log.setNumber}`}
        >
          <Ionicons name="close" size={16} color={c.destructive} />
        </AnimatedButton>
      )}
    </View>
  );
}

/** Header row for the set log table. */
export function SetLogHeader({ editable = true }: { editable?: boolean }) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  return (
    <View style={styles.headerRow}>
      <Text style={[styles.setNumber, styles.headerText, { color: c.tertiaryText }]}>
        Set
      </Text>
      <Text style={[styles.headerText, styles.inputCol, { color: c.tertiaryText }]}>
        Weight, kg or lb
      </Text>
      <Text style={[styles.headerText, styles.inputCol, { color: c.tertiaryText }]}>
        Reps
      </Text>
      <Text style={[styles.headerText, styles.checkButton, { color: c.tertiaryText }]}>Done</Text>
      {editable && <View style={styles.removeBtn} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs + 1,
    paddingHorizontal: spacing.sm,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    gap: spacing.sm,
  },
  headerText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  setNumber: {
    width: 28,
    ...typography.label,
    textAlign: 'center',
  },
  inputCol: {
    flex: 1,
  },
  input: {
    ...typography.bodyMedium,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderWidth: 1,
    minWidth: 0,
    width: '100%',
    textAlign: 'center',
  },
  readonlyValue: {
    ...typography.bodyMedium,
    textAlign: 'center',
  },
  checkButton: {
    width: 32,
    alignItems: 'center',
  },
  removeBtn: {
    width: 24,
    alignItems: 'center',
  },
});
