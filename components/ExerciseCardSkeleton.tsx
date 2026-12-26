import { Skeleton } from '@/components/SkeletonLoader';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { layout, radii, shadows, spacing } from '@/constants/Theme';
import { MotiView } from 'moti';
import { StyleSheet, View } from 'react-native';

/**
 * Skeleton placeholder matching ExerciseCard layout.
 * Shows a pulsing thumbnail + text lines + tag placeholders.
 */
export function ExerciseCardSkeleton() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const shadow = shadows[colorScheme].card;

  return (
    <MotiView
      from={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ type: 'timing', duration: 300 }}
      style={[
        styles.card,
        shadow,
        { backgroundColor: c.card, borderColor: c.border },
      ]}
    >
      {/* Thumbnail skeleton */}
      <Skeleton width={56} height={56} radius={radii.sm} />

      {/* Text content */}
      <View style={styles.content}>
        {/* Title */}
        <Skeleton width="70%" height={16} radius={4} style={{ marginBottom: spacing.sm }} />
        {/* Tags row */}
        <View style={styles.tags}>
          <Skeleton width={52} height={18} radius={radii.sm} />
          <Skeleton width={68} height={18} radius={radii.sm} />
          <Skeleton width={56} height={18} radius={radii.sm} />
        </View>
        {/* Muscle text */}
        <Skeleton width="50%" height={13} radius={4} />
      </View>
    </MotiView>
  );
}

/**
 * Renders N skeleton cards for list loading states.
 */
export function ExerciseCardSkeletonList({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }, (_, i) => (
        <ExerciseCardSkeleton key={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    marginHorizontal: layout.cardMarginH,
    marginVertical: layout.cardMarginV,
    borderRadius: layout.cardRadius,
    borderWidth: 1,
  },
  content: {
    flex: 1,
    marginLeft: spacing.md,
  },
  tags: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: spacing.xs,
  },
  list: {
    paddingTop: spacing.sm,
  },
});
