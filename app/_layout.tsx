import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { BarlowCondensed_600SemiBold, BarlowCondensed_700Bold, useFonts } from '@expo-google-fonts/barlow-condensed';
import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeIn,
    FadeOut,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming
} from 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { animation, headingFont, spacing, typography } from '@/constants/Theme';
import { initializeDatabase } from '@/db/schema';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const DB_NAME = 'tap-a-muscle.db';

/**
 * Animated splash overlay — shows a logo that scales up + fades in,
 * then fades out to reveal the app underneath.
 * It keeps its own state: SQLiteProvider does not render again when only its children change.
 */
function AnimatedSplash() {
  const [done, setDone] = useState(false);
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(0);

  useEffect(() => {
    // Stage 1: scale up + fade in
    logoScale.value = withSpring(1, animation.gentle);
    logoOpacity.value = withTiming(1, { duration: 400 });

    // Stage 2: after a short hold, fade everything out
    const timer = setTimeout(() => {
      setDone(true);
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  if (done) return null;

  return (
    <Animated.View
      exiting={FadeOut.duration(350)}
      style={[layoutStyles.splashOverlay, { backgroundColor: c.background }]}
    >
      <Animated.View style={logoStyle}>
        <Text style={[layoutStyles.splashIcon, { color: c.tint }]}>💪</Text>
        <Text style={[layoutStyles.splashTitle, { color: c.text }]}>
          Tap a Muscle
        </Text>
        <Text style={[layoutStyles.splashSubtitle, { color: c.secondaryText }]}>
          Every exercise, one tap away
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

function LoadingFallback() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  return (
    <View style={[layoutStyles.center, { backgroundColor: c.background }]}>
      <Animated.View entering={FadeIn.duration(300)}>
        <Text style={[layoutStyles.splashIcon, { color: c.tint }]}>💪</Text>
        <Text style={[layoutStyles.loadingText, { color: c.secondaryText }]}>Tap a Muscle</Text>
      </Animated.View>
    </View>
  );
}

// ─── Web OPFS VFS error recovery ─────────────────────────────────────
// expo-sqlite on web uses an OPFS worker with sync access handles.
// During HMR / hot-reload the old worker can keep its handle open,
// and the new SQLiteProvider fails with:
//   "Failed to execute 'createSyncAccessHandle' …"
//   "Invalid VFS state"
//
// The ONLY way to release those handles is to terminate the worker,
// which requires a full page reload. We auto-reload once, using
// sessionStorage to prevent an infinite loop.
// ─────────────────────────────────────────────────────────────────────

const RELOAD_FLAG = '__tap_a_muscle_vfs_reload';

function isVfsError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes('createSyncAccessHandle') ||
    msg.includes('Invalid VFS state') ||
    msg.includes('Access Handles cannot be created')
  );
}

/**
 * If we hit a VFS error, do ONE automatic page reload to kill stale workers.
 * Returns true if a reload was triggered (caller should stop rendering).
 */
function tryAutoReloadForVfs(): boolean {
  if (Platform.OS !== 'web') return false;
  try {
    const alreadyReloaded = sessionStorage.getItem(RELOAD_FLAG);
    if (!alreadyReloaded) {
      sessionStorage.setItem(RELOAD_FLAG, '1');
      window.location.reload();
      return true; // reload in progress
    }
  } catch {
    // sessionStorage not available — fall through to manual retry
  }
  return false;
}

/** Clear the reload flag on successful DB init so future errors can auto-reload again. */
function clearReloadFlag(): void {
  if (Platform.OS !== 'web') return;
  try {
    sessionStorage.removeItem(RELOAD_FLAG);
  } catch {
    // ignore
  }
}

/**
 * Class-based error boundary that catches SQLiteProvider crashes.
 * Needed because SQLiteProvider throws during render (not in an effect),
 * so only a React error boundary can catch it.
 */
interface VfsBoundaryProps {
  children: ReactNode;
}
interface VfsBoundaryState {
  hasError: boolean;
  reloading: boolean;
}

class VfsErrorBoundary extends Component<VfsBoundaryProps, VfsBoundaryState> {
  state: VfsBoundaryState = { hasError: false, reloading: false };

  static getDerivedStateFromError(error: Error): Partial<VfsBoundaryState> | null {
    if (isVfsError(error)) {
      return { hasError: true };
    }
    // Re-throw non-VFS errors so the outer ErrorBoundary handles them
    throw error;
  }

  componentDidCatch(error: Error) {
    if (isVfsError(error) && Platform.OS === 'web') {
      if (tryAutoReloadForVfs()) {
        this.setState({ reloading: true });
      }
    }
  }

  handleManualReload = () => {
    if (Platform.OS === 'web') {
      try {
        sessionStorage.removeItem(RELOAD_FLAG);
      } catch { /* ignore */ }
      window.location.reload();
    }
  };

  render() {
    if (this.state.reloading) {
      return <LoadingFallback />;
    }

    if (this.state.hasError) {
      return (
        <View style={[layoutStyles.center, layoutStyles.errorContainer]}>
          <Text style={layoutStyles.errorTitle}>
            Database Error
          </Text>
          <Text style={layoutStyles.errorMessage}>
            The database could not initialize.{'\n'}
            A page reload usually fixes this.
          </Text>
          <Pressable
            onPress={this.handleManualReload}
            style={[layoutStyles.reloadButton, { backgroundColor: '#c8102e' }]}
          >
            <Text style={[layoutStyles.reloadButtonText, { color: '#fff' }]}>Reload Page</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}

// Kept outside the component: a new function on every render makes SQLiteProvider start again and drop the open screen
async function openDatabase(db: SQLiteDatabase) {
  await initializeDatabase(db);
  clearReloadFlag(); // opened fine, so a later error may reload once again
}

export default function RootLayout() {
  const [fontsReady, fontError] = useFonts({ BarlowCondensed_600SemiBold, BarlowCondensed_700Bold });

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  if (!fontsReady && !fontError) return null; // no font is better than no app

  return (
    <VfsErrorBoundary>
      <Suspense fallback={<LoadingFallback />}>
        <SQLiteProvider
          databaseName={DB_NAME}
          onInit={openDatabase}
        >
          <RootLayoutNav />
          <AnimatedSplash />
        </SQLiteProvider>
      </Suspense>
    </VfsErrorBoundary>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const base = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  // the navigation bars use `card` and `text`: black rubber with white lettering
  const theme = { ...base, colors: { ...base.colors, primary: c.tint, background: c.background, card: c.bar, text: c.barText, border: c.bar } };

  return (
    <ThemeProvider value={theme}>
      <Stack
        screenOptions={{
          animation: 'fade_from_bottom',
          animationDuration: 250,
          headerTitleStyle: { fontFamily: headingFont, fontSize: 27 },
          headerTintColor: c.barText,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="exercise/[id]"
          options={{
            title: 'Exercise',
            presentation: 'card',
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="routine/create"
          options={{
            title: 'New Routine',
            presentation: 'card',
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="routine/[id]"
          options={{
            title: 'Routine',
            presentation: 'card',
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="routine/add-exercise"
          options={{
            title: 'Add Exercise',
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="workout/active"
          options={{
            title: 'Workout',
            presentation: 'card',
            animation: 'slide_from_bottom',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="workout/[id]"
          options={{
            title: 'Workout Summary',
            presentation: 'card',
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="workout/add-exercise"
          options={{
            title: 'Add Exercise',
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            title: 'Settings',
            animation: 'slide_from_right',
          }}
        />

      </Stack>
    </ThemeProvider>
  );
}

const layoutStyles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  splashIcon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  splashTitle: {
    ...typography.heading1,
    textAlign: 'center',
  },
  splashSubtitle: {
    ...typography.heading3,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  loadingText: {
    ...typography.bodyMedium,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  errorContainer: {
    padding: spacing['2xl'],
  },
  errorTitle: {
    ...typography.heading3,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  errorMessage: {
    ...typography.bodySmall,
    color: '#888',
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  reloadButton: {
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  reloadButtonText: {
    ...typography.button,
  },
});
