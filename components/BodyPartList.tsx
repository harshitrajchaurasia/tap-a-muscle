import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { radii, spacing, typography } from '@/constants/Theme';
import { selectableBodyParts } from '@/data/muscle-mapping';
import { useAppStore } from '@/stores/appStore';

/** Pretty-print a slug: "upper-back" → "Upper Back" */
function formatSlug(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

interface BodyPartListProps {
  /** Map of slug → exercise count */
  counts: Record<string, number>;
}

/**
 * Collapsible accordion list of all selectable body parts.
 * Lets users pick a muscle by name when the SVG body map is hard to tap.
 * Shows the exercise count for each body part.
 */
export function BodyPartList({ counts }: BodyPartListProps) {
  const [expanded, setExpanded] = useState(false);
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const { selectedMuscle, setSelectedMuscle } = useAppStore();

  return (
    <View style={[styles.wrapper, { borderColor: c.border }]}>
      {/* Toggle header */}
      <AnimatedButton
        onPress={() => setExpanded((p) => !p)}
        style={[styles.header, { backgroundColor: c.card }]}
        haptic="light"
        pressScale={0.99}
      >
        <Ionicons name="list-outline" size={16} color={c.primary} />
        <Text style={[styles.headerLabel, { color: c.text }]}>Body Parts</Text>
        <Text style={[styles.headerCount, { color: c.tertiaryText }]}>
          {selectableBodyParts.length}
        </Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={c.secondaryText}
        />
      </AnimatedButton>

      {/* Expandable list */}
      {expanded && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 200 }}
          style={[styles.list, { backgroundColor: c.card, borderTopColor: c.border }]}
        >
          {selectableBodyParts.map((slug) => {
            const isActive = selectedMuscle === slug;
            const count = counts[slug] ?? 0;
            return (
              <AnimatedButton
                key={slug}
                onPress={() => setSelectedMuscle(isActive ? null : slug)}
                style={[
                  styles.row,
                  {
                    backgroundColor: isActive ? c.primaryLight : 'transparent',
                    borderBottomColor: c.border,
                  },
                ]}
                haptic="light"
                pressScale={0.99}
              >
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: isActive ? c.primary : c.tertiaryText },
                  ]}
                />
                <Text
                  style={[
                    styles.rowLabel,
                    { color: isActive ? c.primary : c.text },
                    isActive && styles.rowLabelActive,
                  ]}
                >
                  {formatSlug(slug)}
                </Text>
                <Text
                  style={[
                    styles.rowCount,
                    { color: isActive ? c.primary : c.tertiaryText },
                  ]}
                >
                  {count}
                </Text>
              </AnimatedButton>
            );
          })}
        </MotiView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radii.sm,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  headerLabel: {
    ...typography.bodySmall,
    fontWeight: '600',
    flex: 1,
  },
  headerCount: {
    ...typography.caption,
  },
  list: {
    borderTopWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  rowLabel: {
    ...typography.bodySmall,
    flex: 1,
    textTransform: 'capitalize',
  },
  rowLabelActive: {
    fontWeight: '600',
  },
  rowCount: {
    ...typography.caption,
    fontWeight: '600',
    minWidth: 24,
    textAlign: 'right',
  },
});
