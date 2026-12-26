import { Ionicons } from '@expo/vector-icons';
import { AnimatePresence, MotiView } from 'moti';
import { Platform, StyleSheet, Text, View } from 'react-native';
import type { Slug } from '@/data/bodyPaths';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { radii, spacing, typography } from '@/constants/Theme';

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

// ─── Muscle center positions ────────────────────────────────────────
// Derived from the SVG viewBox (724 × 1448).  Values are % of container.
//   x = (viewBox_x / 724) * 100
//   y = (viewBox_y / 1448) * 100

interface MuscleDef {
  slug: Slug;
  label: string;
  x: number;
  y: number;
}

const FRONT_MUSCLES: MuscleDef[] = [
  { slug: 'neck',       label: 'Neck',      x: 50.0,  y: 10.5 },
  { slug: 'deltoids',   label: 'Delts',     x: 29.5,  y: 17.5 },
  { slug: 'chest',      label: 'Chest',     x: 59.5,  y: 22.5 },
  { slug: 'biceps',     label: 'Biceps',    x: 25.0,  y: 27.0 },
  { slug: 'abs',        label: 'Abs',       x: 50.0,  y: 33.0 },
  { slug: 'forearm',    label: 'Forearm',   x: 20.0,  y: 38.0 },
  { slug: 'obliques',   label: 'Obliques',  x: 60.0,  y: 38.0 },
  { slug: 'adductors',  label: 'Adductors', x: 44.0,  y: 50.5 },
  { slug: 'quadriceps', label: 'Quads',     x: 60.0,  y: 59.0 },
];

const BACK_MUSCLES: MuscleDef[] = [
  { slug: 'trapezius',  label: 'Traps',      x: 50.0,  y: 14.0 },
  { slug: 'deltoids',   label: 'Delts',      x: 70.5,  y: 17.5 },
  { slug: 'upper-back', label: 'Upper Back', x: 50.0,  y: 24.0 },
  { slug: 'triceps',    label: 'Triceps',    x: 74.0,  y: 27.5 },
  { slug: 'lower-back', label: 'Low Back',   x: 50.0,  y: 34.0 },
  { slug: 'forearm',    label: 'Forearm',    x: 80.0,  y: 38.0 },
  { slug: 'gluteal',    label: 'Glutes',     x: 50.0,  y: 44.5 },
  { slug: 'hamstring',  label: 'Hamstrings', x: 58.0,  y: 59.0 },
  { slug: 'calves',     label: 'Calves',     x: 42.0,  y: 75.0 },
];

// Centering wrapper: pill floats inside this so it auto-centers on the point
const WRAP = 140;

// ─── Component ──────────────────────────────────────────────────────

interface BodyMapLabelsProps {
  bodySide: 'front' | 'back';
  selectedMuscle: string | null;
  onSelectMuscle: (slug: string) => void;
  counts: Record<string, number>;
  containerWidth: number;
  containerHeight: number;
}

/**
 * On-body interactive muscle labels.
 * Small translucent pills sit directly on each muscle.
 * Tapping selects the muscle; the active pill expands with a glow + count badge.
 */
export function BodyMapLabels({
  bodySide,
  selectedMuscle,
  onSelectMuscle,
  counts,
  containerWidth,
  containerHeight,
}: BodyMapLabelsProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const muscles = bodySide === 'front' ? FRONT_MUSCLES : BACK_MUSCLES;

  if (containerWidth <= 0 || containerHeight <= 0) return null;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      {muscles.map((muscle, index) => {
        const isActive = selectedMuscle === muscle.slug;
        const accent = ACCENT[muscle.slug] ?? '#6366f1';
        const count = counts[muscle.slug] ?? 0;

        const px = (muscle.x / 100) * containerWidth;
        const py = (muscle.y / 100) * containerHeight;

        return (
          <MotiView
            key={`${bodySide}-${muscle.slug}`}
            from={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: isActive ? 1.18 : 1 }}
            transition={{
              type: 'spring',
              damping: 14,
              stiffness: 160,
              delay: index * 40,
            }}
            style={[
              styles.labelWrap,
              {
                // Centred with left/top: the pop-in animation owns `transform` and would drop a translate here.
                left: px - WRAP / 2,
                top: py - 16,
                zIndex: isActive ? 20 : 10,
              },
            ]}
          >
            <AnimatedButton
              onPress={() => onSelectMuscle(muscle.slug)}
              style={[
                styles.pill,
                {
                  backgroundColor: isActive
                    ? accent
                    : isDark
                      ? 'rgba(15, 23, 42, 0.75)'
                      : 'rgba(255, 255, 255, 0.85)',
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
              <AnimatePresence>
                {isActive && (
                  <MotiView
                    key="count"
                    from={{ opacity: 0, scale: 0.5, width: 0 }}
                    animate={{ opacity: 1, scale: 1, width: 'auto' as any }}
                    exit={{ opacity: 0, scale: 0.5, width: 0 }}
                    transition={{ type: 'spring', damping: 16, stiffness: 200 }}
                  >
                    <View
                      style={[
                        styles.countBadge,
                        { backgroundColor: 'rgba(255,255,255,0.3)' },
                      ]}
                    >
                      <Text style={styles.countText}>{count}</Text>
                    </View>
                  </MotiView>
                )}
              </AnimatePresence>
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
    width: WRAP,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' } as any)
      : {}),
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
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radii.full,
    minWidth: 22,
    alignItems: 'center',
    overflow: 'hidden',
  },
  countText: {
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 15,
    color: '#fff',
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
