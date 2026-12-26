import exercisesData from '@/data/exercises.json';
import type { SQLiteDatabase } from 'expo-sqlite';
import { seedExercises } from './seed';

export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      force TEXT,
      level TEXT,
      mechanic TEXT,
      equipment TEXT,
      primary_muscles TEXT NOT NULL,
      secondary_muscles TEXT,
      instructions TEXT,
      category TEXT,
      images TEXT,
      youtube_id TEXT
    );

    CREATE TABLE IF NOT EXISTS favorites (
      exercise_id TEXT PRIMARY KEY REFERENCES exercises(id),
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS routines (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS routine_exercises (
      id TEXT PRIMARY KEY,
      routine_id TEXT NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL REFERENCES exercises(id),
      order_index INTEGER NOT NULL,
      target_sets INTEGER,
      target_reps INTEGER,
      target_weight REAL,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS workout_sessions (
      id TEXT PRIMARY KEY,
      routine_id TEXT REFERENCES routines(id),
      name TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      completed_at INTEGER,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS exercise_logs (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL REFERENCES exercises(id),
      exercise_order INTEGER NOT NULL DEFAULT 0,
      set_number INTEGER NOT NULL,
      reps INTEGER,
      weight REAL,
      duration_seconds INTEGER,
      is_completed INTEGER NOT NULL DEFAULT 0,
      completed_at INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE INDEX IF NOT EXISTS idx_exercises_primary_muscles ON exercises(primary_muscles);
    CREATE INDEX IF NOT EXISTS idx_exercises_category ON exercises(category);
    CREATE INDEX IF NOT EXISTS idx_exercise_logs_session ON exercise_logs(session_id);
    CREATE INDEX IF NOT EXISTS idx_routine_exercises_routine ON routine_exercises(routine_id);
  `);

  // ── Migrations for existing databases ──────────────────────────────
  // Add exercise_order column if missing (added in workout tracker update)
  try {
    await db.runAsync(
      `ALTER TABLE exercise_logs ADD COLUMN exercise_order INTEGER NOT NULL DEFAULT 0`
    );
  } catch {
    // Column already exists — ignore
  }
  // Add is_completed column if missing
  try {
    await db.runAsync(
      `ALTER TABLE exercise_logs ADD COLUMN is_completed INTEGER NOT NULL DEFAULT 0`
    );
  } catch {
    // Column already exists — ignore
  }

  // Seed exercise data from bundled JSON
  await seedExercises(db, exercisesData);
}
