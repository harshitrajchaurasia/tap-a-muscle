import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import { formatElapsed } from '@/components/WorkoutTimer';
import Colors from '@/constants/Colors';
import { layout, shadows, spacing, typography } from '@/constants/Theme';
import type { WorkoutSessionWithStats } from '@/db/queries';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

function formatDate(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sessionDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return d.toLocaleDateString(undefined, { weekday: 'long' });
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatVolume(volume: number): string {
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}k`;
  return volume.toString();
}

interface WorkoutSessionCardProps {
  session: WorkoutSessionWithStats;
  onPress: (id: string) => void;
  onLongPress?: (id: string) => void;
}

export function WorkoutSessionCard({
  session,
  onPress,
  onLongPress,
}: WorkoutSessionCardProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const shadow = shadows[colorScheme].card;

  return (
    <AnimatedButton
      onPress={() => onPress(session.id)}
      onLongPress={onLongPress ? () => onLongPress(session.id) : undefined}
      style={[
        styles.card,
        shadow,
        { backgroundColor: c.card, borderColor: c.border },
      ]}
      haptic="light"
      accessibilityRole="button"
      accessibilityLabel={`${session.name}. ${formatDate(session.startedAt)}. Long press to delete.`}
    >
      <View style={styles.cardContent}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.sessionName, { color: c.text }]}
            numberOfLines={1}
          >
            {session.name}
          </Text>
          <Text style={[styles.dateText, { color: c.tertiaryText }]}>
            {formatDate(session.startedAt)}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons name="time-outline" size={14} color={c.secondaryText} />
            <Text style={[styles.statText, { color: c.secondaryText }]}>
              {formatElapsed(session.totalDuration)}
            </Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="barbell-outline" size={14} color={c.secondaryText} />
            <Text style={[styles.statText, { color: c.secondaryText }]}>
              {session.exerciseCount} exercise{session.exerciseCount !== 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="layers-outline" size={14} color={c.secondaryText} />
            <Text style={[styles.statText, { color: c.secondaryText }]}>
              {session.totalSets} set{session.totalSets !== 1 ? 's' : ''}
            </Text>
          </View>
          {session.totalVolume > 0 && (
            <View style={styles.stat}>
              <Ionicons name="trending-up-outline" size={14} color={c.secondaryText} />
              <Text style={[styles.statText, { color: c.secondaryText }]}>
                {formatVolume(session.totalVolume)} lifted
              </Text>
            </View>
          )}
        </View>
      </View>

      <Ionicons name="chevron-forward" size={20} color={c.tertiaryText} />
    </AnimatedButton>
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
  cardContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sessionName: {
    ...typography.bodySemibold,
    fontSize: 17,
    flex: 1,
    marginRight: spacing.sm,
  },
  dateText: {
    ...typography.caption,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statText: {
    ...typography.caption,
  },
});
