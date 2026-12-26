import type { SQLiteDatabase } from 'expo-sqlite';

interface RawExercise {
  id: string;
  name: string;
  force?: string | null;
  level?: string;
  mechanic?: string | null;
  equipment?: string | null;
  primaryMuscles: string[];
  secondaryMuscles?: string[];
  instructions?: string[];
  category?: string;
  images?: string[];
  youtubeId?: string | null;
}

export async function seedExercises(
  db: SQLiteDatabase,
  exercises: RawExercise[]
): Promise<void> {
  // Check if already seeded with the correct number of exercises
  const count = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM exercises'
  );
  if (count && count.count >= exercises.length) {
    return;
  }

  // If we have fewer exercises than expected, clear and re-seed
  if (count && count.count > 0 && count.count < exercises.length) {
    await db.runAsync('DELETE FROM favorites');
    await db.runAsync('DELETE FROM exercises');
  }

  // Insert in batches for performance
  const batchSize = 50;
  for (let i = 0; i < exercises.length; i += batchSize) {
    const batch = exercises.slice(i, i + batchSize);
    await db.withTransactionAsync(async () => {
      for (const exercise of batch) {
        await db.runAsync(
          `INSERT OR IGNORE INTO exercises (id, name, force, level, mechanic, equipment, primary_muscles, secondary_muscles, instructions, category, images, youtube_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            exercise.id,
            exercise.name,
            exercise.force ?? null,
            exercise.level ?? null,
            exercise.mechanic ?? null,
            exercise.equipment ?? null,
            JSON.stringify(exercise.primaryMuscles),
            JSON.stringify(exercise.secondaryMuscles ?? []),
            JSON.stringify(exercise.instructions ?? []),
            exercise.category ?? null,
            JSON.stringify(exercise.images ?? []),
            exercise.youtubeId ?? null,
          ]
        );
      }
    });
  }
}
