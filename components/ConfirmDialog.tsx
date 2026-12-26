import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { radii, spacing, typography } from '@/constants/Theme';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={[styles.dialog, { backgroundColor: c.card }]}>
          <Text style={[styles.title, { color: c.text }]}>{title}</Text>
          {message && (
            <Text style={[styles.message, { color: c.secondaryText }]}>
              {message}
            </Text>
          )}
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              style={[styles.button, styles.cancelButton, { borderColor: c.border }]}
            >
              <Text style={[styles.buttonText, { color: c.secondaryText }]}>
                {cancelLabel}
              </Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              style={[
                styles.button,
                styles.confirmButton,
                { backgroundColor: destructive ? c.destructive : c.primary },
              ]}
            >
              <Text style={[styles.buttonText, { color: c.buttonText }]}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** Simple alert dialog (no cancel, just OK). */
interface AlertDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  onDismiss: () => void;
}

export function AlertDialog({ visible, title, message, onDismiss }: AlertDialogProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={[styles.dialog, { backgroundColor: c.card }]}>
          <Text style={[styles.title, { color: c.text }]}>{title}</Text>
          {message && (
            <Text style={[styles.message, { color: c.secondaryText }]}>
              {message}
            </Text>
          )}
          <View style={styles.actions}>
            <Pressable
              onPress={onDismiss}
              style={[styles.button, styles.confirmButton, { backgroundColor: c.primary }]}
            >
              <Text style={[styles.buttonText, { color: c.buttonText }]}>OK</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: spacing['2xl'],
  },
  dialog: {
    width: '100%',
    maxWidth: 340,
    borderRadius: radii.lg,
    padding: spacing['2xl'],
  },
  title: {
    ...typography.heading3,
    marginBottom: spacing.sm,
  },
  message: {
    ...typography.body,
    marginBottom: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'flex-end',
  },
  button: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.sm,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  confirmButton: {},
  buttonText: {
    ...typography.button,
  },
});
