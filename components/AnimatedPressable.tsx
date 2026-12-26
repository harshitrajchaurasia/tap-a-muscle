import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { animation } from '@/constants/Theme';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, type GestureResponderEvent, type PressableProps, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface AnimatedPressableButtonProps extends PressableProps {
  /** Haptic feedback intensity on press. Defaults to 'light'. Set 'none' to disable. */
  haptic?: 'light' | 'medium' | 'heavy' | 'none';
  /** Scale target when pressed. Defaults to 0.97. Set to 1 to disable scale. */
  pressScale?: number;
  /** Additional animated container styles */
  animatedStyle?: ViewStyle;
}

/**
 * Drop-in `Pressable` replacement with:
 * - Spring scale animation on press/release
 * - Optional haptic feedback (iOS/Android)
 *
 * Usage:
 * ```tsx
 * <AnimatedButton onPress={handlePress} haptic="light">
 *   <Text>Tap me</Text>
 * </AnimatedButton>
 * ```
 */
export function AnimatedButton({
  haptic = 'light',
  pressScale = 0.97,
  style,
  animatedStyle: extraAnimatedStyle,
  onPressIn,
  onPressOut,
  onPress,
  children,
  ...rest
}: AnimatedPressableButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn: PressableProps['onPressIn'] = (e) => {
    scale.value = withSpring(pressScale, animation.snappy);
    onPressIn?.(e);
  };

  const handlePressOut: PressableProps['onPressOut'] = (e) => {
    scale.value = withSpring(1, animation.spring);
    onPressOut?.(e);
  };

  const handlePress: PressableProps['onPress'] = (e) => {
    if (haptic !== 'none' && Platform.OS !== 'web') {
      const impact =
        haptic === 'heavy'
          ? Haptics.ImpactFeedbackStyle.Heavy
          : haptic === 'medium'
            ? Haptics.ImpactFeedbackStyle.Medium
            : Haptics.ImpactFeedbackStyle.Light;
      Haptics.impactAsync(impact);
    }
    onPress?.(e);
  };

  return (
    <AnimatedPressable
      style={[animatedStyles, extraAnimatedStyle, style]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}

/**
 * Animated heart/favorite toggle button with a "pop" scale effect.
 */
interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  size?: number;
}

export function FavoriteButton({ isFavorite, onToggle, size = 24 }: FavoriteButtonProps) {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const scale = useSharedValue(1);

  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = (e: GestureResponderEvent) => {
    // Stop propagation so parent Pressable (e.g. card) doesn't fire onPress
    e.stopPropagation();
    // Pop animation: scale up to 1.3, then back to 1
    scale.value = withSpring(1.3, animation.snappy, () => {
      scale.value = withSpring(1, animation.gentle);
    });
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onToggle();
  };

  // Use Ionicons inline — imported where used. Here we render a simple heart using expo vector icons.
  const Ionicons = require('@expo/vector-icons/Ionicons').default;

  return (
    <AnimatedPressable
      onPress={handlePress}
      hitSlop={12}
      style={[animatedStyles, { padding: 4 }]}
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Ionicons
        name={isFavorite ? 'heart' : 'heart-outline'}
        size={size}
        color={isFavorite ? c.destructive : c.tertiaryText}
      />
    </AnimatedPressable>
  );
}
