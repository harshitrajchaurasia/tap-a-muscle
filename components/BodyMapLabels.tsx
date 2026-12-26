import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line } from 'react-native-svg';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { radii, spacing, typography } from '@/constants/Theme';
import { PILL_HEIGHT, placeLabels, type MuscleDef } from '@/utils/placeLabels';

// ─── Per-muscle accent colours ──────────────────────────────────────
const ACCENT: Record<string, string> = {
  neck:         '#8B5CF6',
  deltoids:     '#F97316',
  chest:        '#EF4444',
  biceps:       '#3B82F6',
  abs:          '#10B981',
  forearm:      '#06B6D4',
  obliques:     '#F59E0B',
  adductors:    '#EC4899',
  quadriceps:   '#14B8A6',
  trapezius:    '#A855F7',
  'upper-back': '#EF4444',
  triceps:      '#3B82F6',
  'lower-back': '#F59E0B',
  gluteal:      '#EC4899',
  hamstring:    '#14B8A6',
  calves:       '#06B6D4',
};

// ─── Where each muscle is ───────────────────────────────────────────
// x and y are % of the drawing, measured from the paths. `side` is where its label stands.

const FRONT_MUSCLES: MuscleDef[] = [
  { slug: 'deltoids',   label: 'Delts',     x: 32.7, y: 24.2, side: 'left' },
  { slug: 'biceps',     label: 'Biceps',    x: 28.0, y: 31.0, side: 'left' },
  { slug: 'forearm',    label: 'Forearm',   x: 22.5, y: 41.5, side: 'left' },
  { slug: 'quadriceps', label: 'Quads',     x: 38.2, y: 57.5, side: 'left' },
  { slug: 'neck',       label: 'Neck',      x: 53.1, y: 19.2, side: 'right' },
  { slug: 'chest',      label: 'Chest',     x: 60.0, y: 26.0, side: 'right' },
  { slug: 'abs',        label: 'Abs',       x: 54.6, y: 32.0, side: 'right' },
  { slug: 'obliques',   label: 'Obliques',  x: 61.2, y: 38.0, side: 'right' },
  { slug: 'adductors',  label: 'Adductors', x: 57.6, y: 51.0, side: 'right' },
];

const BACK_MUSCLES: MuscleDef[] = [
  { slug: 'trapezius',  label: 'Traps',      x: 45.0, y: 17.7, side: 'left' },
  { slug: 'upper-back', label: 'Upper Back', x: 38.0, y: 26.0, side: 'left' },
  { slug: 'lower-back', label: 'Low Back',   x: 44.9, y: 38.9, side: 'left' },
  { slug: 'gluteal',    label: 'Glutes',     x: 41.0, y: 46.5, side: 'left' },
  { slug: 'calves',     label: 'Calves',     x: 36.8, y: 73.3, side: 'left' },
  { slug: 'deltoids',   label: 'Delts',      x: 68.4, y: 24.5, side: 'right' },
  { slug: 'triceps',    label: 'Triceps',    x: 70.0, y: 30.5, side: 'right' },
  { slug: 'forearm',    label: 'Forearm',    x: 76.5, y: 41.0, side: 'right' },
  { slug: 'hamstring',  label: 'Hamstrings', x: 61.0, y: 60.0, side: 'right' },
];

// ─── Component ──────────────────────────────────────────────────────

interface BodyMapLabelsProps {
  bodySide: 'front' | 'back';
  selectedMuscle: string | null;
  onSelectMuscle: (slug: string) => void;
  containerWidth: number;
  containerHeight: number;
}

/**
 * Muscle labels on both sides of the body, each with a line to its muscle, so the drawing stays free.
 * Tapping selects the muscle; the active label fills with colour.
 */
export function BodyMapLabels({
  bodySide,
  selectedMuscle,
  onSelectMuscle,
  containerWidth,
  containerHeight,
}: BodyMapLabelsProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const muscles = bodySide === 'front' ? FRONT_MUSCLES : BACK_MUSCLES;

  if (containerWidth <= 0 || containerHeight <= 0) return null;

  const placed = placeLabels(muscles, containerHeight);
  const inner = containerWidth * 0.1; // how far a label may reach over the edge of the drawing

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Svg width={containerWidth} height={containerHeight} style={styles.lines} pointerEvents="none">
        {placed.map((m) => {
          const active = selectedMuscle === m.slug;
          const x = (m.x / 100) * containerWidth;
          const y = (m.y / 100) * containerHeight;
          const colour = active ? ACCENT[m.slug] : isDark ? '#9aa1ab' : '#6b727c';
          return (
            <G key={m.slug}>
              <Line x1={m.side === 'left' ? inner : containerWidth - inner} y1={m.labelY} x2={x} y2={y} stroke={colour} strokeWidth={active ? 2.5 : 1.25} />
              <Circle cx={x} cy={y} r={active ? 5 : 3.5} fill={ACCENT[m.slug]} stroke="#fff" strokeWidth={1.5} />
            </G>
          );
        })}
      </Svg>
      {placed.map((muscle, index) => {
        const isActive = selectedMuscle === muscle.slug;
        const accent = ACCENT[muscle.slug] ?? '#6366f1';

        return (
          <MotiView
            key={`${bodySide}-${muscle.slug}`}
            from={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: 'spring',
              damping: 14,
              stiffness: 160,
              delay: index * 40,
            }}
            style={[
              styles.labelWrap,
              muscle.side === 'left' ? { right: containerWidth - inner } : { left: containerWidth - inner },
              { top: muscle.labelY - PILL_HEIGHT / 2, zIndex: isActive ? 20 : 10 },
            ]}
          >
            <AnimatedButton
              onPress={() => onSelectMuscle(muscle.slug)}
              style={[
                styles.pill,
                {
                  backgroundColor: isActive ? accent : Colors[colorScheme].card,
                  borderColor: isActive ? accent : `${accent}70`,
                  borderWidth: isActive ? 2 : 1.5,
                },
                isActive && pillGlow(accent),
              ]}
              haptic="light"
              pressScale={0.9}
            >
              {/* Accent dot indicator */}
              <View style={[styles.accentDot, { backgroundColor: accent }]} />
              <Text
                style={[
                  styles.pillText,
                  {
                    color: isActive
                      ? '#fff'
                      : isDark ? '#e2e8f0' : '#1e293b',
                  },
                ]}
                numberOfLines={1}
              >
                {muscle.label}
              </Text>
            </AnimatedButton>
          </MotiView>
        );
      })}
    </View>
  );
}

// Platform-specific glow for active pills
function pillGlow(color: string) {
  return Platform.select({
    web: {
      boxShadow: `0 0 14px ${color}88, 0 2px 8px rgba(0,0,0,0.2)`,
    },
    default: {
      elevation: 8,
      shadowColor: color,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
    },
  }) as any;
}

// ─── Toggle button ──────────────────────────────────────────────────

interface LabelsToggleProps {
  visible: boolean;
  onToggle: () => void;
}

export function LabelsToggle({ visible, onToggle }: LabelsToggleProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

  return (
    <AnimatedButton
      onPress={onToggle}
      style={[
        styles.toggleBtn,
        {
          backgroundColor: visible ? c.primaryLight : c.card,
          borderColor: visible ? c.primary : c.border,
        },
      ]}
      haptic="light"
    >
      <Ionicons
        name={visible ? 'eye' : 'eye-off-outline'}
        size={14}
        color={visible ? c.primary : c.tertiaryText}
      />
      <Text
        style={[
          styles.toggleLabel,
          { color: visible ? c.primary : c.secondaryText },
        ]}
      >
        Labels
      </Text>
    </AnimatedButton>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  labelWrap: {
    position: 'absolute',
  },
  lines: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'visible',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  accentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  toggleLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
});
