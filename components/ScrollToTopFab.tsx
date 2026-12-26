import { Ionicons } from '@expo/vector-icons';
import { AnimatePresence, MotiView } from 'moti';
import { Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { layout, shadows, spacing } from '@/constants/Theme';

interface ScrollToTopFabProps {
  /** Whether the FAB should be visible */
  visible: boolean;
  /** Called when the user taps the FAB */
  onPress: () => void;
}

/**
 * Floating action button that appears when the user has scrolled past
 * the body map. Tapping scrolls back to the top.
 */
export function ScrollToTopFab({ visible, onPress }: ScrollToTopFabProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const insets = useSafeAreaInsets();

  // Position above tab bar. On iOS the tab bar already accounts for
  // the safe area, so we only need a small offset. On web / Android
  // use a fixed bottom value.
  const bottomOffset = Platform.OS === 'ios'
    ? Math.max(insets.bottom, 24) + 64  // above tab bar
    : spacing['4xl'] + 64;              // ~104px from bottom

  return (
    <AnimatePresence>
      {visible && (
        <MotiView
          from={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: 'timing', duration: 200 }}
          style={[styles.fabContainer, { bottom: bottomOffset, right: spacing.xl }]}
        >
          <AnimatedButton
            onPress={onPress}
            style={[
              styles.fab,
              shadows[colorScheme].elevated,
              { backgroundColor: c.primary },
            ]}
            haptic="light"
            pressScale={0.9}
          >
            <Ionicons name="chevron-up" size={24} color={c.buttonText} />
          </AnimatedButton>
        </MotiView>
      )}
    </AnimatePresence>
  );
}

const styles = StyleSheet.create({
  fabContainer: {
    position: 'absolute',
    zIndex: 10,
  },
  fab: {
    width: layout.fabSize,
    height: layout.fabSize,
    borderRadius: layout.fabSize / 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
