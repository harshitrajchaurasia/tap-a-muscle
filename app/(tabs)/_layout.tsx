import { Ionicons } from '@expo/vector-icons';
import { Link, Tabs } from 'expo-router';
import { Image, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { headingFont, labelFont, layout, spacing } from '@/constants/Theme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  // phones: the two web links shrink to their icons so the title keeps its room
  const compact = useWindowDimensions().width < 600;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.barActive,
        tabBarInactiveTintColor: c.barIdle,
        headerShown: Platform.OS !== 'web' || typeof window !== 'undefined',
        tabBarShowLabel: true,
        headerTitleStyle: { fontFamily: headingFont, fontSize: 27, fontWeight: 'normal' },
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarStyle: {
          borderTopColor: c.bar,
          backgroundColor: c.bar,
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingBottom: Platform.OS === 'ios' ? 24 : 6,
          paddingTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tap a Muscle',
          // the app's own icon in front of its name, as on the home screen and the browser tab
          headerTitle: ({ children }) => (
            <View style={styles.headerRow}>
              <Image source={require('@/assets/images/favicon.png')} style={styles.titleIcon} />
              <Text style={{ fontFamily: headingFont, fontSize: 27, color: c.barText }} numberOfLines={1}>{children}</Text>
            </View>
          ),
          tabBarLabel: 'Muscles',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'body' : 'body-outline'} size={layout.tabIconSize} color={color} />
          ),
          headerRight: () => (
            <View style={styles.headerRow}>
              {Platform.OS === 'web' && (
                // the web demo is reached from the portfolio, so it links back; the phone apps don't
                <>
                  <Link href="https://harshit.saakura.dev/projects/#tap-a-muscle" aria-label="More projects" style={[styles.back, { color: c.barText }]}>
                    <Ionicons name="grid-outline" size={compact ? 19 : 14} color={c.barText} />{compact ? null : ' More projects'}
                  </Link>
                  <Link href="https://github.com/harshitrajchaurasia/tap-a-muscle" target="_blank" aria-label="View on GitHub" style={[styles.back, { color: c.barText }]}>
                    <Ionicons name="logo-github" size={compact ? 20 : 15} color={c.barText} />{compact ? null : ' View on GitHub'}
                  </Link>
                </>
              )}
              <Link href="/settings" asChild>
                <Pressable style={styles.headerButton} hitSlop={8}>
                  <Ionicons name="settings-outline" size={22} color={c.barText} />
                </Pressable>
              </Link>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorites',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'heart' : 'heart-outline'} size={layout.tabIconSize} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Workouts',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'barbell' : 'barbell-outline'} size={layout.tabIconSize} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Workout Log',
          tabBarLabel: 'Log',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'time' : 'time-outline'} size={layout.tabIconSize} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)', // the tile is the same dark as the bar; the ring shows its edge
    marginRight: spacing.sm + 2,
  },
  back: {
    fontFamily: labelFont,
    fontSize: 16,
    letterSpacing: 0.3,
    opacity: 0.8,
    marginRight: spacing.lg,
  },
  headerButton: {
    marginRight: spacing.lg,
    padding: spacing.xs,
  },
  tabLabel: {
    fontFamily: labelFont,
    fontSize: 14,
    lineHeight: 18,
    marginTop: 2,
  },
  tabItem: {
    padding: 0, // on a phone more than this leaves no height for the name under the icon
    minHeight: 44,
  },
});