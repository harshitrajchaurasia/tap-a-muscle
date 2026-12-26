import { useState } from 'react';
import {
  ScrollView,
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
import { useImageConfigStore } from '@/stores/imageConfigStore';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  const {
    customBaseUrl,
    setCustomBaseUrl,
    resetToDefaults,
  } = useImageConfigStore();

  const [urlInput, setUrlInput] = useState(customBaseUrl ?? '');
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  function handleApplyCustomUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setCustomBaseUrl(null);
      setAlertMessage('The standard photos are back.');
      return;
    }
    // Basic URL validation
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setAlertMessage('The address must start with http:// or https://');
      return;
    }
    setCustomBaseUrl(trimmed.replace(/\/$/, '')); // strip trailing slash
    setAlertMessage('Your photos are used from now on.');
  }

  function handleReset() {
    resetToDefaults();
    setUrlInput('');
    setAlertMessage('The standard photos are back.');
  }

  return (
    <>
      <AlertDialog
        visible={!!alertMessage}
        title="Settings"
        message={alertMessage ?? ''}
        onDismiss={() => setAlertMessage(null)}
      />
      <ScrollView
        style={[styles.container, { backgroundColor: c.background }]}
        contentContainerStyle={styles.content}
      >
        <Text style={[styles.sectionTitle, { color: c.text }]}>Your data</Text>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[typography.bodySmall, { color: c.text }]}>
            Favorites, routines and your workout log are saved only on this device. There is no account, and
            they are never sent anywhere.
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: c.text }]}>
          Exercise photos
        </Text>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[styles.label, { color: c.tertiaryText }]}>
            Address of your own photos
          </Text>
          <Text style={[styles.hint, { color: c.secondaryText }]}>
            The photos load from a free public collection. To use your own, put them online under the same names
            (for example /Pushups/0.jpg) and enter the address here.
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: c.text,
                backgroundColor: c.inputBackground,
                borderColor: c.border,
              },
            ]}
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder="https://example.com/exercise-photos"
            placeholderTextColor={c.tertiaryText}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <AnimatedButton
            style={[styles.button, { backgroundColor: c.tint }]}
            onPress={handleApplyCustomUrl}
            haptic="light"
          >
            <Text style={[styles.buttonText, { color: c.buttonText }]}>Use my photos</Text>
          </AnimatedButton>
        </View>

        {/* ─── Reset ─── */}
        <AnimatedButton
          style={[styles.button, styles.resetButton, { borderColor: c.destructive }]}
          onPress={handleReset}
          haptic="medium"
        >
          <Text style={[styles.buttonText, { color: c.destructive }]}>
            Go back to the standard photos
          </Text>
        </AnimatedButton>

        <View style={{ height: spacing['4xl'] }} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: layout.screenPadding,
  },
  sectionTitle: {
    ...typography.heading2,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  card: {
    borderRadius: layout.cardRadius,
    borderWidth: 1,
    padding: layout.screenPadding,
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  hint: {
    ...typography.caption,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    marginBottom: spacing.md,
  },
  button: {
    height: 44,
    borderRadius: radii.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    ...typography.button,
  },
  resetButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    marginTop: spacing.xl,
  },
});
