import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { layout, radii, spacing, typography } from '@/constants/Theme';
import { MUSCLE_CATEGORIES } from '@/data/muscle-mapping';
import { useAppStore } from '@/stores/appStore';

interface CategoryChipsProps {
  /** Exercise count per category id */
  counts?: Record<string, number>;
}

/**
 * Horizontal scrollable row of category chips.
 * Used on narrow/mobile screens where the full CategoryCards grid
 * would take too much vertical space.
 */
export function CategoryChips({ counts }: CategoryChipsProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const { selectedCategory, setSelectedCategory, setBrowseAll, browseAll } = useAppStore();

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Browse All chip */}
        <AnimatedButton
          onPress={() => setBrowseAll(!browseAll)}
          style={[
            styles.chip,
            {
              backgroundColor: browseAll ? c.primary : c.card,
              borderColor: browseAll ? c.primary : c.border,
            },
          ]}
          haptic="light"
        >
          <Ionicons
            name="grid-outline"
            size={14}
            color={browseAll ? '#fff' : c.primary}
          />
          <Text style={[styles.chipLabel, { color: browseAll ? '#fff' : c.text }]}>
            All
          </Text>
        </AnimatedButton>

        {/* Per-category chips */}
        {MUSCLE_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <AnimatedButton
              key={cat.id}
              onPress={() => setSelectedCategory(isActive ? null : cat.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? c.primary : c.card,
                  borderColor: isActive ? c.primary : c.border,
                },
              ]}
              haptic="light"
            >
              <Ionicons
                name={cat.icon as any}
                size={14}
                color={isActive ? '#fff' : c.primary}
              />
              <Text style={[styles.chipLabel, { color: isActive ? '#fff' : c.text }]}>
                {cat.label}
              </Text>
              {counts?.[cat.id] != null && (
                <Text
                  style={[
                    styles.chipCount,
                    { color: isActive ? 'rgba(255,255,255,0.7)' : c.tertiaryText },
                  ]}
                >
                  {counts[cat.id]}
                </Text>
              )}
            </AnimatedButton>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: layout.screenPadding,
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  chipLabel: {
    ...typography.buttonSmall,
  },
  chipCount: {
    ...typography.caption,
  },
});
