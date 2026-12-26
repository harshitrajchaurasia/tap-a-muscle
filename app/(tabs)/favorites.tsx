import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { MotiView } from 'moti';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { ExerciseCardSkeletonList } from '@/components/ExerciseCardSkeleton';
import { ExpandableExerciseCard } from '@/components/ExpandableExerciseCard';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { animation, spacing, typography } from '@/constants/Theme';
import { getFavoriteExercises, type Exercise } from '@/db/queries';
import { useFavorites } from '@/hooks/useFavorites';
import { useAppStore } from '@/stores/appStore';

export default function FavoritesScreen() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const db = useSQLiteContext();
  const { isFavorite, toggle: toggleFavorite } = useFavorites();
  const favoriteIds = useAppStore((s) => s.favoriteIds);
  const [favorites, setFavorites] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  // Re-fetch favorites list whenever favoriteIds changes (toggle add/remove)
  useEffect(() => {
    setLoading(true);
    getFavoriteExercises(db)
      .then(setFavorites)
      .finally(() => setLoading(false));
  }, [db, favoriteIds]);

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <MotiView
            from={{ opacity: 0, translateY: 16 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: 'timing',
              duration: 350,
              delay: Math.min(index, animation.maxStaggerItems) * animation.staggerDelay,
            }}
          >
            <ExpandableExerciseCard
              exercise={item}
              isFavorite={isFavorite(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
              isExpanded={expandedIds.has(item.id)}
              onToggleExpand={() => toggleExpand(item.id)}
            />
          </MotiView>
        )}
        ListEmptyComponent={
          loading ? (
            <ExerciseCardSkeletonList count={4} />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="heart-outline" size={48} color={c.tertiaryText} style={{ marginBottom: spacing.lg }} />
              <Text style={[styles.emptyText, { color: c.text }]}>
                No favorites yet
              </Text>
              <Text style={[styles.emptySubtext, { color: c.tertiaryText }]}>
                Tap the heart on any exercise to save it here
              </Text>
            </View>
          )
        }
        contentContainerStyle={favorites.length === 0 ? styles.emptyList : styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  emptyList: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing['3xl'],
  },
  emptyText: {
    ...typography.heading3,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
});
