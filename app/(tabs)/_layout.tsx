import { Ionicons } from '@expo/vector-icons';
import { Link, Tabs } from 'expo-router';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { headingFont, labelFont, layout, spacing } from '@/constants/Theme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];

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
          tabBarLabel: 'Muscles',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'body' : 'body-outline'} size={layout.tabIconSize} color={color} />
          ),
          headerRight: () => (
            <Link href="/settings" asChild>
              <Pressable style={styles.headerButton} hitSlop={8}>
                <Ionicons name="settings-outline" size={22} color={c.barText} />
              </Pressable>
            </Link>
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