import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { AlertDialog } from '@/components/ConfirmDialog';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { layout, radii, spacing, typography } from '@/constants/Theme';
import { createRoutine } from '@/db/queries';

export default function CreateRoutineScreen() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canSave = name.trim().length > 0 && !saving;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      const routine = await createRoutine(db, name.trim(), description.trim() || undefined);
      // Navigate to the new routine detail page
      router.replace({ pathname: '/routine/[id]', params: { id: routine.id } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setErrorMessage('Failed to create routine: ' + msg);
      setSaving(false);
    }
  };

  const inputColors = { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border };

  return (
    <>
    <AlertDialog
      visible={!!errorMessage}
      title="Error"
      message={errorMessage ?? ''}
      onDismiss={() => setErrorMessage(null)}
    />
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: c.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.form}>
        <Text style={[styles.label, { color: c.text }]}>
          Routine Name *
        </Text>
        <TextInput
          style={[styles.input, inputColors]}
          placeholder="e.g. Push Day, Full Body A"
          placeholderTextColor={c.tertiaryText}
          value={name}
          onChangeText={setName}
          autoFocus
          returnKeyType="next"
        />

        <Text style={[styles.label, { color: c.text }]}>
          Description
        </Text>
        <TextInput
          style={[styles.input, styles.textArea, inputColors]}
          placeholder="Optional: describe this routine"
          placeholderTextColor={c.tertiaryText}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          returnKeyType="done"
          blurOnSubmit
        />

        <AnimatedButton
          style={[styles.saveButton, { backgroundColor: c.primary }, !canSave && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!canSave}
          haptic="medium"
        >
          <Text style={[styles.saveButtonText, { color: c.buttonText }]}>
            {saving ? 'Creating...' : 'Create Routine'}
          </Text>
        </AnimatedButton>
      </View>
    </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    padding: spacing.xl,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs + 2,
    marginTop: layout.screenPadding,
  },
  input: {
    ...typography.body,
    padding: spacing.md + 2,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    paddingVertical: spacing.md + 2,
    borderRadius: radii.md,
    alignItems: 'center',
    marginTop: spacing['3xl'],
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    ...typography.button,
  },
});
