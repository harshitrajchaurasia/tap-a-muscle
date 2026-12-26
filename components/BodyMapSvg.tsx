import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import {
  BACK_OUTLINE,
  BACK_VIEWBOX,
  BODY_BACK,
  BODY_FRONT,
  FRONT_OUTLINE,
  FRONT_VIEWBOX,
  type BodyPartPath,
  type Slug,
} from '@/data/bodyPaths';

// ─── Intensity → fill colour ────────────────────────────────────────
const INTENSITY_COLORS: Record<number, string> = {
  1: '#f87171',
  2: '#ef4444',
  3: '#dc2626',
};

const DEFAULT_FILL = '#3f3f3f';
const HEAD_FILL = '#bebebe';
const OUTLINE_STROKE = '#808080';
const FILL_TRANSITION_MS = 200;
const PRESSED_OPACITY = 0.7;

const AnimatedPath = Animated.createAnimatedComponent(Path);

// ─── Types ──────────────────────────────────────────────────────────
export interface HighlightedMuscle {
  slug: Slug;
  intensity: number;
}

interface BodyMapSvgProps {
  side: 'front' | 'back';
  width: number;
  height: number;
  highlightedMuscles: HighlightedMuscle[];
  onMusclePress?: (slug: Slug) => void;
}

// ─── Component ──────────────────────────────────────────────────────
export function BodyMapSvg({
  side,
  width,
  height,
  highlightedMuscles,
  onMusclePress,
}: BodyMapSvgProps) {
  const bodyParts = side === 'front' ? BODY_FRONT : BODY_BACK;
  const viewBox = side === 'front' ? FRONT_VIEWBOX : BACK_VIEWBOX;
  const outline = side === 'front' ? FRONT_OUTLINE : BACK_OUTLINE;

  // Build slug → fill colour lookup
  const fillMap = new Map<Slug, string>();
  for (const { slug, intensity } of highlightedMuscles) {
    fillMap.set(slug, INTENSITY_COLORS[intensity] ?? INTENSITY_COLORS[1]);
  }

  const handlePress = useCallback(
    (slug: Slug) => {
      onMusclePress?.(slug);
    },
    [onMusclePress],
  );

  return (
    <Svg
      viewBox={viewBox}
      width={width}
      height={height}
      accessible
      accessibilityLabel={`male-body-${side}`}
    >
      {/* Body outline — rendered first, behind muscles */}
      <Path
        d={outline}
        stroke={OUTLINE_STROKE}
        strokeWidth={2}
        fill="none"
        strokeLinecap="butt"
        vectorEffect="non-scaling-stroke"
      />

      {/* Muscle groups */}
      {bodyParts.map((part) => (
        <MuscleGroup
          key={part.slug}
          part={part}
          fill={fillMap.get(part.slug) ?? (part.slug === 'head' ? HEAD_FILL : DEFAULT_FILL)}
          onPress={handlePress}
        />
      ))}
    </Svg>
  );
}

// ─── Individual muscle group ────────────────────────────────────────
interface MuscleGroupProps {
  part: BodyPartPath;
  fill: string;
  onPress: (slug: Slug) => void;
}

function MuscleGroup({ part, fill, onPress }: MuscleGroupProps) {
  const [pressed, setPressed] = useState(false);

  // ─── Animated fill transition ──────────────────────────────
  const prevFillRef = useRef(fill);
  const progress = useSharedValue(1);
  const fromColor = useSharedValue(fill);
  const toColor = useSharedValue(fill);

  useEffect(() => {
    if (fill !== prevFillRef.current) {
      fromColor.value = prevFillRef.current;
      toColor.value = fill;
      progress.value = 0;
      progress.value = withTiming(1, { duration: FILL_TRANSITION_MS });
      prevFillRef.current = fill;
    }
  }, [fill]);

  const animatedProps = useAnimatedProps(() => ({
    fill: interpolateColor(
      progress.value,
      [0, 1],
      [fromColor.value, toColor.value],
    ),
  }));

  // ─── Paths & handlers ──────────────────────────────────────
  const allPaths = [
    ...(part.paths.common ?? []),
    ...(part.paths.left ?? []),
    ...(part.paths.right ?? []),
  ];

  const handlePress = useCallback(() => {
    onPress(part.slug);
  }, [onPress, part.slug]);

  const handlePressIn = useCallback(() => setPressed(true), []);
  const handlePressOut = useCallback(() => setPressed(false), []);

  // Web: onPress on <G>, hover CSS handles visual feedback
  if (Platform.OS === 'web') {
    return (
      <G onPress={handlePress}>
        {allPaths.map((d, i) => (
          <AnimatedPath
            key={`${part.slug}-${i}`}
            d={d}
            animatedProps={animatedProps}
          />
        ))}
      </G>
    );
  }

  // Native: onPress + press feedback (opacity) on each path
  return (
    <G opacity={pressed ? PRESSED_OPACITY : 1}>
      {allPaths.map((d, i) => (
        <AnimatedPath
          key={`${part.slug}-${i}`}
          d={d}
          animatedProps={animatedProps}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        />
      ))}
    </G>
  );
}
