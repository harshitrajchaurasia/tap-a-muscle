import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { animation, layout, radii, spacing, typography } from '@/constants/Theme';

/** Available batch size options */
export const PAGE_SIZE_OPTIONS = [20, 50, 100, 0] as const;
export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

function pageSizeLabel(size: PageSize): string {
  return size === 0 ? 'All' : String(size);
}

interface CollapsibleResultsHeaderProps {
  /** Text describing the results, e.g. "45 exercises for Chest" */
  headerText: string;
  /** Whether the results section is currently collapsed */
  isCollapsed: boolean;
  /** Toggle collapse / expand */
  onToggleCollapse: () => void;
  /** Clear all selections */
  onClear: () => void;
  /** Current page/batch size (0 = all) */
  pageSize?: PageSize;
  /** Called when user picks a new page size */
  onPageSizeChange?: (size: PageSize) => void;
}

/**
 * Tappable header bar for the results section.
 * Shows a rotating chevron, result description, and clear button.
 */
export function CollapsibleResultsHeader({
  headerText,
  isCollapsed,
  onToggleCollapse,
  onClear,
  pageSize,
  onPageSizeChange,
}: CollapsibleResultsHeaderProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  // Animate chevron rotation: 0° when expanded (pointing down), 180° when collapsed (pointing right)
  const rotation = useSharedValue(0);
  rotation.value = withSpring(isCollapsed ? -90 : 0, animation.gentle);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View style={[styles.container, { borderBottomColor: c.border }]}>
      <AnimatedButton
        onPress={onToggleCollapse}
        style={styles.headerTouchable}
        haptic="light"
        pressScale={0.99}
      >
        <Animated.View style={chevronStyle}>
          <Ionicons name="chevron-down" size={18} color={c.secondaryText} />
        </Animated.View>
        <Text style={[styles.headerText, { color: c.secondaryText }]} numberOfLines={1}>
          {headerText}
          {isCollapsed ? '  (collapsed)' : ''}
        </Text>
      </AnimatedButton>
      <AnimatedButton
        onPress={onClear}
        style={[styles.clearBtn, { backgroundColor: c.primaryLight }]}
        haptic="light"
      >
        <Ionicons name="close" size={14} color={c.primary} />
        <Text style={[styles.clearBtnText, { color: c.primary }]}>Clear</Text>
      </AnimatedButton>

      {/* Page-size selector */}
      {pageSize != null && onPageSizeChange && !isCollapsed && (
        <View style={styles.pageSizeRow}>
          {PAGE_SIZE_OPTIONS.map((opt) => {
            const active = opt === pageSize;
            return (
              <AnimatedButton
                key={opt}
                onPress={() => onPageSizeChange(opt)}
                style={[
                  styles.pageSizeChip,
                  {
                    backgroundColor: active ? c.primary : 'transparent',
                    borderColor: active ? c.primary : c.border,
                  },
                ]}
                haptic="light"
              >
                <Text
                  style={[
                    styles.pageSizeLabel,
                    { color: active ? '#fff' : c.secondaryText },
                  ]}
                >
                  {pageSizeLabel(opt)}
                </Text>
              </AnimatedButton>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  headerTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerText: {
    ...typography.bodySmall,
    flex: 1,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    marginLeft: spacing.sm,
  },
  clearBtnText: {
    ...typography.buttonSmall,
  },
  pageSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginLeft: spacing.sm,
  },
  pageSizeChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
    borderWidth: 1,
    minWidth: 32,
    alignItems: 'center',
  },
  pageSizeLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
});
