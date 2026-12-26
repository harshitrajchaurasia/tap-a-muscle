import { type TextStyle, type ViewStyle } from 'react-native';

// ─── Spacing Scale ───────────────────────────────────────────────────
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
} as const;

// ─── Border Radius ───────────────────────────────────────────────────
export const radii = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 9999,
} as const;

// ─── Typography Scale ────────────────────────────────────────────────
/** Condensed athletic lettering for headings, buttons and labels. Loaded in app/_layout.tsx */
export const headingFont = 'BarlowCondensed_700Bold';
export const labelFont = 'BarlowCondensed_600SemiBold';

export const typography = {
  heading1: {
    fontFamily: headingFont,
    fontSize: 36,
    fontWeight: 'normal',
    lineHeight: 40,
  } satisfies TextStyle,
  heading2: {
    fontFamily: headingFont,
    fontSize: 28,
    fontWeight: 'normal',
    lineHeight: 32,
  } satisfies TextStyle,
  heading3: {
    fontFamily: headingFont,
    fontSize: 23,
    fontWeight: 'normal',
    lineHeight: 27,
  } satisfies TextStyle,
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 22,
  } satisfies TextStyle,
  bodyMedium: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 21,
  } satisfies TextStyle,
  bodySemibold: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  } satisfies TextStyle,
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  } satisfies TextStyle,
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  } satisfies TextStyle,
  captionMedium: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  } satisfies TextStyle,
  label: {
    fontFamily: labelFont,
    fontSize: 16,
    fontWeight: 'normal',
    lineHeight: 20,
  } satisfies TextStyle,
  tag: {
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 14,
  } satisfies TextStyle,
  button: {
    fontFamily: labelFont,
    fontSize: 20,
    fontWeight: 'normal',
    lineHeight: 24,
  } satisfies TextStyle,
  buttonSmall: {
    fontFamily: labelFont,
    fontSize: 18,
    fontWeight: 'normal',
    lineHeight: 21,
  } satisfies TextStyle,
} as const;

// ─── Shadows ─────────────────────────────────────────────────────────
export const shadows = {
  light: {
    card: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    } satisfies ViewStyle,
    elevated: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 6,
    } satisfies ViewStyle,
    subtle: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 2,
      elevation: 1,
    } satisfies ViewStyle,
  },
  dark: {
    card: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    } satisfies ViewStyle,
    elevated: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 6,
    } satisfies ViewStyle,
    subtle: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    } satisfies ViewStyle,
  },
} as const;

// ─── Animation Timing Presets ────────────────────────────────────────
export const animation = {
  spring: {
    damping: 15,
    stiffness: 150,
  },
  gentle: {
    damping: 20,
    stiffness: 120,
  },
  snappy: {
    damping: 12,
    stiffness: 200,
  },
  /** Standard duration for fade transitions */
  fadeDuration: 250,
  /** Duration for list item stagger delay */
  staggerDelay: 50,
  /** Max items to stagger (avoid delay buildup) */
  maxStaggerItems: 8,
} as const;

// ─── Layout Constants ────────────────────────────────────────────────
export const layout = {
  /** Standard horizontal screen padding */
  screenPadding: spacing.lg,
  /** Card horizontal margin */
  cardMarginH: spacing.lg,
  /** Card vertical margin */
  cardMarginV: spacing.xs,
  /** Standard card border radius */
  cardRadius: radii.md,
  /** Standard input height */
  inputHeight: 44,
  /** FAB size */
  fabSize: 56,
  /** Tab bar icon size */
  tabIconSize: 24,
} as const;
