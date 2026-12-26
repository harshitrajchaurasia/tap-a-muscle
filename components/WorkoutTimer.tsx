import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { typography } from '@/constants/Theme';
import { useWorkoutStore } from '@/stores/workoutStore';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/** Format seconds into HH:MM:SS or MM:SS. */
function formatElapsed(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return hrs > 0
    ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
    : `${pad(mins)}:${pad(secs)}`;
}

export { formatElapsed };

interface WorkoutTimerProps {
  /** Override start time (ms). If not provided, reads from workoutStore. */
  startTimeMs?: number | null;
  /** Timer text size variant. */
  size?: 'large' | 'compact';
}

export function WorkoutTimer({ startTimeMs, size = 'large' }: WorkoutTimerProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const storeStartTime = useWorkoutStore((s) => s.startTime);
  const effectiveStart = startTimeMs ?? storeStartTime;

  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!effectiveStart) {
      setElapsed(0);
      return;
    }

    // Calculate initial elapsed
    setElapsed(Math.max(0, Math.floor((Date.now() - effectiveStart) / 1000)));

    const interval = setInterval(() => {
      setElapsed(Math.max(0, Math.floor((Date.now() - effectiveStart) / 1000)));
    }, 1000);

    return () => clearInterval(interval);
  }, [effectiveStart]);

  const isLarge = size === 'large';

  return (
    <View style={styles.container}>
      <Text
        style={[
          isLarge ? styles.timerLarge : styles.timerCompact,
          { color: c.success },
        ]}
      >
        {formatElapsed(elapsed)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  timerLarge: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
    fontVariant: ['tabular-nums'],
  },
  timerCompact: {
    ...typography.bodySemibold,
    fontVariant: ['tabular-nums'],
  },
});
