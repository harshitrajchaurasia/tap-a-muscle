import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { radii, spacing } from '@/constants/Theme';
import { MotiView } from 'moti';
import { type ViewStyle } from 'react-native';

interface SkeletonProps {
  /** Width of the skeleton. Defaults to '100%'. */
  width?: number | `${number}%`;
  /** Height of the skeleton. Required. */
  height: number;
  /** Border radius. Defaults to radii.sm (8). */
  radius?: number;
  /** Additional styles */
  style?: ViewStyle;
}

/**
 * Animated skeleton placeholder with a subtle pulse.
 * Uses Moti for the looping opacity animation.
 */
export function Skeleton({ width = '100%', height, radius = radii.sm, style }: SkeletonProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  return (
    <MotiView
      from={{ opacity: 0.5 }}
      animate={{ opacity: 1 }}
      transition={{
        type: 'timing',
        duration: 800,
        loop: true,
      }}
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: c.skeleton,
        },
        style,
      ]}
    />
  );
}

/**
 * A container skeleton for inline text lines (body text placeholders).
 * Renders multiple lines with slight width variations.
 */
interface SkeletonLinesProps {
  /** Number of lines to render */
  lines?: number;
  /** Line height. Defaults to 14. */
  lineHeight?: number;
  /** Gap between lines. Defaults to spacing.sm (8). */
  gap?: number;
  /** Additional container styles */
  style?: ViewStyle;
}

export function SkeletonLines({ lines = 3, lineHeight = 14, gap = spacing.sm, style }: SkeletonLinesProps) {
  const widths = ['100%', '92%', '80%', '95%', '70%', '88%'] as const;

  return (
    <MotiView style={style}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          width={widths[i % widths.length] as `${number}%`}
          height={lineHeight}
          radius={4}
          style={{ marginBottom: i < lines - 1 ? gap : 0 }}
        />
      ))}
    </MotiView>
  );
}
