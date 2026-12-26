import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { MotiView } from 'moti';
import { useCallback, useEffect, useState } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { AnimatedButton } from '@/components/AnimatedPressable';
import { ExerciseImage } from '@/components/ExerciseImage';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { animation, layout, radii, spacing, typography } from '@/constants/Theme';
import {
    addExerciseToRoutine,
    getAllExercises,
    type Exercise,
} from '@/db/queries';

export default function AddExerciseScreen() {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme];
  const db = useSQLiteContext();

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState<Set<string>>(new Set());

  useEffect(() => {
    getAllExercises(db).then(setExercises);
  }, [db]);

  const filtered = search.trim()
    ? exercises.filter((e) =>
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.primaryMuscles.some((m) => m.toLowerCase().includes(search.toLowerCase())) ||
        (e.equipment && e.equipment.toLowerCase().includes(search.toLowerCase()))
      )
    : exercises;

  const handleAdd = useCallback(
    async (exercise: Exercise) => {
      if (!routineId || adding.has(exercise.id)) return;
      setAdding((prev) => new Set(prev).add(exercise.id));
      try {
        await addExerciseToRoutine(db, routineId, exercise.id, {
          targetSets: 3,
          targetReps: 10,
        });
      } catch {
        // ignore errors for now
      }
      // Keep the "Added" state so user has visual confirmation
    },
    [db, routineId, adding]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Exercise; index: number }) => {
      const isAdded = adding.has(item.id);
      return (
        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 300, delay: Math.min(index, animation.maxStaggerItems) * animation.staggerDelay }}
        >
          <View
            style={[
              styles.card,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <ExerciseImage images={item.images} mode="thumbnail" height={48} />
            <View style={styles.cardContent}>
              <Text
                style={[styles.exerciseName, { color: c.text }]}
                numberOfLines={1}
              >
                {item.name}
              </Text>
              <Text
                style={[styles.exerciseMeta, { color: c.secondaryText }]}
                numberOfLines={1}
              >
                {item.primaryMuscles.join(', ')}
                {item.equipment ? ` · ${item.equipment}` : ''}
              </Text>
            </View>
            <AnimatedButton
              onPress={() => handleAdd(item)}
              disabled={isAdded}
              style={[
                styles.addBtn,
                { backgroundColor: isAdded ? c.success : c.primary },
              ]}
              haptic="light"
            >
              <Ionicons
                name={isAdded ? 'checkmark' : 'add'}
                size={20}
                color={c.buttonText}
              />
            </AnimatedButton>
          </View>
        </MotiView>
      );
    },
    [colorScheme, adding, handleAdd]
  );

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <View style={styles.searchContainer}>
        <TextInput
          style={[
            styles.searchInput,
            { backgroundColor: c.inputBackground, color: c.text, borderColor: c.border },
          ]}
          placeholder="Search exercises..."
          placeholderTextColor={c.tertiaryText}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[typography.body, { color: c.tertiaryText }]}>
              {search.trim() ? 'No exercises match your search' : 'Loading exercises...'}
            </Text>
          </View>
        }
      />

      <View style={[styles.footer, { backgroundColor: c.background, borderTopColor: c.border }]}>
        <AnimatedButton
          onPress={() => router.back()}
          style={[styles.doneButton, { backgroundColor: c.primary }]}
          accessibilityRole="button"
          accessibilityLabel={`Done. ${adding.size} exercises added.`}
          haptic="medium"
        >
          <Text style={[styles.doneButtonText, { color: c.buttonText }]}>
            Done {adding.size > 0 ? `(${adding.size} added)` : ''}
          </Text>
        </AnimatedButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  searchInput: {
    ...typography.body,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  listContent: {
    paddingBottom: 80,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: layout.screenPadding,
    marginHorizontal: layout.cardMarginH,
    marginVertical: 3,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  cardContent: {
    flex: 1,
  },
  exerciseName: {
    ...typography.label,
    marginBottom: 2,
  },
  exerciseMeta: {
    ...typography.caption,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: spacing['4xl'],
    alignItems: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: layout.screenPadding,
    paddingBottom: spacing.xl + spacing.xs,
    borderTopWidth: 1,
  },
  doneButton: {
    paddingVertical: spacing.md + 2,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  doneButtonText: {
    ...typography.button,
  },
});
