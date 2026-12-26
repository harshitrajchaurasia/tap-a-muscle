import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Platform,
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
import {
  DEFAULT_IMAGE_BASE_URL,
  getImageSourceLabel,
  useImageConfigStore,
} from '@/stores/imageConfigStore';

/**
 * Settings screen — Image configuration & admin skeleton.
 *
 * Future expansion:
 * - Per-exercise image override management
 * - Bulk image upload via API
 * - Local image asset management
 * - Export / import configuration
 */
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

  const sourceLabel = getImageSourceLabel(useImageConfigStore.getState());

  function handleApplyCustomUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setCustomBaseUrl(null);
      setAlertMessage('Reset to default CDN');
      return;
    }
    // Basic URL validation
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setAlertMessage('URL must start with http:// or https://');
      return;
    }
    setCustomBaseUrl(trimmed.replace(/\/$/, '')); // strip trailing slash
    setAlertMessage('Custom image URL applied');
  }

  function handleReset() {
    resetToDefaults();
    setUrlInput('');
    setAlertMessage('All image settings reset to defaults');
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
        {/* ─── Image Source Configuration ─── */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>
          Image Source
        </Text>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[styles.label, { color: c.tertiaryText }]}>
            Current source
          </Text>
          <Text style={[styles.value, { color: c.text }]}>
            {sourceLabel}
          </Text>

          <View style={[styles.separator, { backgroundColor: c.border }]} />

          <Text style={[styles.label, { color: c.tertiaryText }]}>
            Default CDN
          </Text>
          <Text style={[styles.mono, { color: c.secondaryText }]} numberOfLines={2}>
            {DEFAULT_IMAGE_BASE_URL}
          </Text>

          <View style={[styles.separator, { backgroundColor: c.border }]} />

          <Text style={[styles.label, { color: c.tertiaryText }]}>
            Custom image base URL
          </Text>
          <Text style={[styles.hint, { color: c.secondaryText }]}>
            Override the default CDN with your own server. Images must be served
            at the same relative paths (e.g. /Exercise_Name/0.jpg).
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
            placeholder="https://your-api.com/exercise-images"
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
            <Text style={[styles.buttonText, { color: c.buttonText }]}>Apply Custom URL</Text>
          </AnimatedButton>
        </View>

        {/* ─── Local Images (future) ─── */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>
          Local Images
        </Text>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={styles.comingSoonRow}>
            <Ionicons name="construct-outline" size={16} color={c.secondaryText} />
            <Text style={[styles.hint, { color: c.secondaryText, flex: 1 }]}>
              Coming soon — Bundle images with the app for fully offline use.
              Place images in assets/exercises/ following the same folder structure.
            </Text>
          </View>
          <AnimatedButton
            style={[styles.button, styles.disabledButton]}
            disabled
            haptic="none"
          >
            <Text style={[styles.buttonText, { opacity: 0.5 }]}>
              Enable Local Images (Coming Soon)
            </Text>
          </AnimatedButton>
        </View>

        {/* ─── Per-Exercise Overrides (future) ─── */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>
          Exercise Image Overrides
        </Text>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={styles.comingSoonRow}>
            <Ionicons name="construct-outline" size={16} color={c.secondaryText} />
            <Text style={[styles.hint, { color: c.secondaryText, flex: 1 }]}>
              Coming soon — Override images for individual exercises. Upload
              custom photos or link to specific URLs per exercise.
            </Text>
          </View>
          <Text style={[styles.overrideCount, { color: c.text }]}>
            Active overrides: 0
          </Text>
          <AnimatedButton
            style={[styles.button, styles.disabledButton]}
            disabled
            haptic="none"
          >
            <Text style={[styles.buttonText, { opacity: 0.5 }]}>
              Manage Overrides (Coming Soon)
            </Text>
          </AnimatedButton>
        </View>

        {/* ─── Admin API (future) ─── */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>
          Admin API
        </Text>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={styles.comingSoonRow}>
            <Ionicons name="construct-outline" size={16} color={c.secondaryText} />
            <Text style={[styles.hint, { color: c.secondaryText, flex: 1 }]}>
              Coming soon — Connect to an admin API to manage exercise images
              remotely. This will enable bulk upload, image approval workflows,
              and syncing across devices.
            </Text>
          </View>
          <AnimatedButton
            style={[styles.button, styles.disabledButton]}
            disabled
            haptic="none"
          >
            <Text style={[styles.buttonText, { opacity: 0.5 }]}>
              Configure API (Coming Soon)
            </Text>
          </AnimatedButton>
        </View>

        {/* ─── Reset ─── */}
        <AnimatedButton
          style={[styles.button, styles.resetButton, { borderColor: c.destructive }]}
          onPress={handleReset}
          haptic="medium"
        >
          <Text style={[styles.buttonText, { color: c.destructive }]}>
            Reset All Image Settings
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
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  value: {
    ...typography.bodyMedium,
    fontWeight: '600',
  },
  mono: {
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  hint: {
    ...typography.caption,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  separator: {
    height: 1,
    opacity: 0.3,
    marginVertical: spacing.md,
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
  disabledButton: {
    backgroundColor: '#636366',
    opacity: 0.5,
  },
  resetButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    marginTop: spacing.xl,
  },
  overrideCount: {
    ...typography.body,
    fontWeight: '500',
    marginBottom: spacing.md,
  },
  comingSoonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
});
