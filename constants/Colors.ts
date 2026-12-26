const tintColorLight = '#c8102e';
const tintColorDark = '#ff5a63';

const palette = {
  light: {
    text: '#17191c',
    secondaryText: '#4d535b',
    tertiaryText: '#6a717a',
    background: '#e9ebee',
    card: '#fff',
    inputBackground: '#fff',
    border: '#c9ced4',
    separator: '#c6c6c8',
    tint: tintColorLight,
    tabIconDefault: '#b0b0b0',
    tabIconSelected: tintColorLight,

    // Rubber-black bars at the top and bottom, in both schemes
    bar: '#17191c',
    barText: '#fff',
    barIdle: '#a9b0b8',
    barActive: '#ffc20e',

    // Semantic action colors
    primary: tintColorLight,
    primaryLight: '#fbe3e6',
    destructive: '#ff3b30',
    success: '#34c759',
    warning: '#f59e0b',
    buttonText: '#fff',
    overlay: 'rgba(0, 0, 0, 0.4)',

    // Shimmer / skeleton
    skeleton: '#e5e5ea',
    skeletonHighlight: '#f2f2f7',

    // Tag chips
    levelTagBg: '#dbeafe',
    levelTagText: '#1d4ed8',
    equipmentTagBg: '#fef3c7',
    equipmentTagText: '#92400e',
    categoryTagBg: '#d1fae5',
    categoryTagText: '#065f46',
    forceTagBg: '#ede9fe',
    forceTagText: '#5b21b6',
    mechanicTagBg: '#fce7f3',
    mechanicTagText: '#9d174d',
    primaryMuscleBg: '#fee2e2',
    primaryMuscleText: '#991b1b',
    secondaryMuscleBg: '#ffedd5',
    secondaryMuscleText: '#9a3412',

    // Workout tracker
    workoutActive: '#34c759',
    workoutActiveBg: '#dcfce7',
    workoutActiveBorder: '#bbf7d0',
    workoutCompletedBg: '#f0fdf4',
    workoutSetBadge: '#e8f4fd',
    workoutSetBadgeText: '#1d4ed8',
    workoutProgressTrack: '#e5e5ea',
    workoutProgressFill: '#34c759',
  },
  dark: {
    text: '#fff',
    secondaryText: '#aaa',
    tertiaryText: '#666',
    background: '#101214',
    card: '#1f2226',
    inputBackground: '#2c2c2e',
    border: '#333',
    separator: '#3a3a3c',
    tint: tintColorDark,
    tabIconDefault: '#666',
    tabIconSelected: tintColorDark,

    // Rubber-black bars at the top and bottom, in both schemes
    bar: '#17191c',
    barText: '#fff',
    barIdle: '#a9b0b8',
    barActive: '#ffc20e',

    // Semantic action colors
    primary: tintColorDark,
    primaryLight: '#4a1a20',
    destructive: '#ff453a',
    success: '#30d158',
    warning: '#ffd60a',
    buttonText: '#fff',
    overlay: 'rgba(0, 0, 0, 0.6)',

    // Shimmer / skeleton
    skeleton: '#2c2c2e',
    skeletonHighlight: '#3a3a3c',

    // Tag chips — deeper, muted tones for dark backgrounds
    levelTagBg: '#1e3a5f',
    levelTagText: '#93c5fd',
    equipmentTagBg: '#4a3728',
    equipmentTagText: '#fcd34d',
    categoryTagBg: '#1a3a2a',
    categoryTagText: '#6ee7b7',
    forceTagBg: '#2e1a4a',
    forceTagText: '#c4b5fd',
    mechanicTagBg: '#3a1a2e',
    mechanicTagText: '#f9a8d4',
    primaryMuscleBg: '#3b1515',
    primaryMuscleText: '#fca5a5',
    secondaryMuscleBg: '#3b2010',
    secondaryMuscleText: '#fdba74',

    // Workout tracker
    workoutActive: '#30d158',
    workoutActiveBg: '#0a2e14',
    workoutActiveBorder: '#145a28',
    workoutCompletedBg: '#0d2818',
    workoutSetBadge: '#1e3a5f',
    workoutSetBadgeText: '#93c5fd',
    workoutProgressTrack: '#2c2c2e',
    workoutProgressFill: '#30d158',
  },
};

export type ColorScheme = keyof typeof palette;
export type ColorPalette = (typeof palette)[ColorScheme];

export default palette;
