import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { animation, layout, radii, shadows, spacing, typography } from '@/constants/Theme';
import { MUSCLE_CATEGORIES } from '@/data/muscle-mapping';
import { useAppStore } from '@/stores/appStore';

interface CategoryCardsProps {
  /** Exercise count per category id, e.g. { arms: 120, chest: 55 } */
  counts?: Record<string, number>;
}

export function CategoryCards({ counts }: CategoryCardsProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const shadow = shadows[colorScheme].card;
  const { selectedCategory, setSelectedCategory, setBrowseAll } = useAppStore();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.sectionTitle, { color: c.text }]}>
          Explore by Muscle Group
        </Text>
        <AnimatedButton
          onPress={() => setBrowseAll(true)}
          style={[styles.browseAllButton, { backgroundColor: c.primaryLight }]}
          haptic="light"
        >
          <Text style={[styles.browseAllText, { color: c.primary }]}>Browse All</Text>
          <Ionicons name="arrow-forward" size={14} color={c.primary} />
        </AnimatedButton>
      </View>
      <View style={styles.grid}>
        {MUSCLE_CATEGORIES.map((category, index) => {
          const isActive = selectedCategory === category.id;
          return (
            <MotiView
              key={category.id}
              from={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: 'timing',
                duration: 300,
                delay: Math.min(index, animation.maxStaggerItems) * 60,
              }}
              style={styles.gridItem}
            >
              <AnimatedButton
                onPress={() => setSelectedCategory(isActive ? null : category.id)}
                style={[
                  styles.card,
                  shadow,
                  {
                    backgroundColor: isActive ? c.primary : c.card,
                    borderColor: isActive ? c.primary : c.border,
                  },
                ]}
                haptic="light"
                accessibilityRole="button"
                accessibilityLabel={`${category.label} exercises${counts?.[category.id] ? `, ${counts[category.id]} exercises` : ''}`}
                accessibilityState={{ selected: isActive }}
              >
                <View style={[styles.iconCircle, { backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : c.primaryLight }]}>
                  <Ionicons
                    name={category.icon as any}
                    size={22}
                    color={isActive ? '#fff' : c.primary}
                  />
                </View>
                <Text
                  style={[
                    styles.cardLabel,
                    { color: isActive ? '#fff' : c.text },
                  ]}
                  numberOfLines={1}
                >
                  {category.label}
                </Text>
                {counts?.[category.id] != null && (
                  <Text
                    style={[
                      styles.cardCount,
                      { color: isActive ? 'rgba(255,255,255,0.7)' : c.tertiaryText },
                    ]}
                  >
                    {counts[category.id]} exercises
                  </Text>
                )}
              </AnimatedButton>
            </MotiView>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.heading3,
  },
  browseAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
  },
  browseAllText: {
    ...typography.buttonSmall,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gridItem: {
    width: '31%',
    flexGrow: 1,
    minWidth: 100,
  },
  card: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardLabel: {
    ...typography.bodySemibold,
    textAlign: 'center',
  },
  cardCount: {
    ...typography.caption,
    textAlign: 'center',
  },
});
