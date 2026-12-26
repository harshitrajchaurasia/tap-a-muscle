/* eslint-disable @typescript-eslint/no-require-imports */

// ─── Mocks must be declared before imports ──────────────────────────
// Mock react-native-reanimated (jest-expo preset handles the basics,
// but we need createAnimatedComponent to return a simple wrapper)
jest.mock('react-native-reanimated', () => {
  const mockReact = require('react');
  const RN = require('react-native');

  return {
    __esModule: true,
    default: {
      createAnimatedComponent: (Component: any) => {
        const Wrapped = mockReact.forwardRef((props: any, ref: any) =>
          mockReact.createElement(Component, { ...props, ref }),
        );
        Wrapped.displayName = `Animated(${Component.displayName || Component.name || 'Component'})`;
        return Wrapped;
      },
    },
    useSharedValue: (init: any) => ({ value: init }),
    useAnimatedProps: (fn: () => any) => {
      // Return computed animated props as plain props
      try {
        return fn();
      } catch {
        return {};
      }
    },
    withTiming: (val: any) => val,
    interpolateColor: (_progress: number, _input: number[], output: string[]) =>
      output[output.length - 1],
  };
});

// Mock react-native-svg so Path/G/Svg render as Views with test props
jest.mock('react-native-svg', () => {
  const mockReact = require('react');
  const RN = require('react-native');

  const Svg = (props: any) =>
    mockReact.createElement(
      RN.View,
      { testID: 'svg-root', accessibilityLabel: props.accessibilityLabel },
      props.children,
    );

  const G = (props: any) =>
    mockReact.createElement(
      RN.View,
      {
        testID: props.testID ?? 'svg-g',
        onPress: props.onPress,
        style: { opacity: props.opacity },
      },
      props.children,
    );

  const Path = (props: any) =>
    mockReact.createElement(RN.View, {
      testID: props.testID ?? `path-${props.d?.slice(0, 10) ?? 'empty'}`,
      accessibilityLabel: props.accessibilityLabel,
      onPress: props.onPress,
      onPressIn: props.onPressIn,
      onPressOut: props.onPressOut,
    });

  return { __esModule: true, default: Svg, Svg, G, Path };
});

// ─── Now import the tested component ────────────────────────────────
import { fireEvent, render } from '@testing-library/react-native';

import { BodyMapSvg, type HighlightedMuscle } from '@/components/BodyMapSvg';
import { BODY_BACK, BODY_FRONT } from '@/data/bodyPaths';

// ─── Tests ──────────────────────────────────────────────────────────
describe('BodyMapSvg', () => {
  const defaultProps = {
    width: 300,
    height: 600,
    highlightedMuscles: [] as HighlightedMuscle[],
  };

  describe('rendering', () => {
    it('renders without crashing for side="front"', () => {
      const { getByTestId } = render(
        <BodyMapSvg {...defaultProps} side="front" />,
      );
      expect(getByTestId('svg-root')).toBeTruthy();
    });

    it('renders without crashing for side="back"', () => {
      const { getByTestId } = render(
        <BodyMapSvg {...defaultProps} side="back" />,
      );
      expect(getByTestId('svg-root')).toBeTruthy();
    });

    it('renders correct number of muscle group G elements for front', () => {
      const { getAllByTestId } = render(
        <BodyMapSvg {...defaultProps} side="front" />,
      );
      // Each muscle group renders a <G> which is mocked as <View testID="svg-g">
      const groups = getAllByTestId('svg-g');
      expect(groups).toHaveLength(BODY_FRONT.length);
    });

    it('renders correct number of muscle group G elements for back', () => {
      const { getAllByTestId } = render(
        <BodyMapSvg {...defaultProps} side="back" />,
      );
      const groups = getAllByTestId('svg-g');
      expect(groups).toHaveLength(BODY_BACK.length);
    });
  });

  describe('accessibility', () => {
    it('has accessibility label containing "front" for front side', () => {
      const { getByLabelText } = render(
        <BodyMapSvg {...defaultProps} side="front" />,
      );
      expect(getByLabelText('male-body-front')).toBeTruthy();
    });

    it('has accessibility label containing "back" for back side', () => {
      const { getByLabelText } = render(
        <BodyMapSvg {...defaultProps} side="back" />,
      );
      expect(getByLabelText('male-body-back')).toBeTruthy();
    });
  });

  describe('onMusclePress', () => {
    it('fires onMusclePress callback when a muscle group is pressed', () => {
      const onPress = jest.fn();
      const { getAllByTestId } = render(
        <BodyMapSvg
          {...defaultProps}
          side="front"
          onMusclePress={onPress}
        />,
      );

      // In jest-expo (Platform.OS = 'ios') the native branch runs:
      // onPress is on each <Path> child, not on <G> directly.
      // fireEvent.press on the G bubbles, triggering the callback.
      const groups = getAllByTestId('svg-g');
      fireEvent.press(groups[0]);

      expect(onPress).toHaveBeenCalled();
    });

    it('does not throw when onMusclePress is undefined', () => {
      const { getAllByTestId } = render(
        <BodyMapSvg {...defaultProps} side="front" />,
      );

      const groups = getAllByTestId('svg-g');
      expect(() => fireEvent.press(groups[0])).not.toThrow();
    });
  });

  describe('highlighted muscles', () => {
    it('renders without errors when muscles are highlighted', () => {
      const highlighted: HighlightedMuscle[] = [
        { slug: 'chest', intensity: 1 },
        { slug: 'biceps', intensity: 2 },
        { slug: 'abs', intensity: 3 },
      ];

      const { getByTestId } = render(
        <BodyMapSvg
          {...defaultProps}
          side="front"
          highlightedMuscles={highlighted}
        />,
      );

      expect(getByTestId('svg-root')).toBeTruthy();
    });
  });
});
