import type { SQLiteDatabase } from 'expo-sqlite';

export interface Exercise {
  id: string;
  name: string;
  force: string | null;
  level: string | null;
  mechanic: string | null;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  category: string | null;
  images: string[];
  youtubeId: string | null;
}

interface ExerciseRow {
  id: string;
  name: string;
  force: string | null;
  level: string | null;
  mechanic: string | null;
  equipment: string | null;
  primary_muscles: string;
  secondary_muscles: string | null;
  instructions: string | null;
  category: string | null;
  images: string | null;
  youtube_id: string | null;
}

function rowToExercise(row: ExerciseRow): Exercise {
  return {
    id: row.id,
    name: row.name,
    force: row.force,
    level: row.level,
    mechanic: row.mechanic,
    equipment: row.equipment,
    primaryMuscles: JSON.parse(row.primary_muscles),
    secondaryMuscles: row.secondary_muscles ? JSON.parse(row.secondary_muscles) : [],
    instructions: row.instructions ? JSON.parse(row.instructions) : [],
    category: row.category,
    images: row.images ? JSON.parse(row.images) : [],
    youtubeId: row.youtube_id,
  };
}

export async function getAllExercises(db: SQLiteDatabase): Promise<Exercise[]> {
  const rows = await db.getAllAsync<ExerciseRow>('SELECT * FROM exercises ORDER BY name');
  return rows.map(rowToExercise);
}

export async function getExerciseById(db: SQLiteDatabase, id: string): Promise<Exercise | null> {
  const row = await db.getFirstAsync<ExerciseRow>('SELECT * FROM exercises WHERE id = ?', [id]);
  return row ? rowToExercise(row) : null;
}

export async function getExercisesByMuscle(
  db: SQLiteDatabase,
  muscle: string
): Promise<Exercise[]> {
  const rows = await db.getAllAsync<ExerciseRow>(
    `SELECT * FROM exercises
     WHERE primary_muscles LIKE ? OR secondary_muscles LIKE ?
     ORDER BY name`,
    [`%"${muscle}"%`, `%"${muscle}"%`]
  );
  return rows.map(rowToExercise);
}

export async function getExercisesByMuscles(
  db: SQLiteDatabase,
  muscles: string[]
): Promise<Exercise[]> {
  if (muscles.length === 0) return [];
  const conditions = muscles.map(() => '(primary_muscles LIKE ? OR secondary_muscles LIKE ?)').join(' OR ');
  const params = muscles.flatMap((m) => [`%"${m}"%`, `%"${m}"%`]);
  const rows = await db.getAllAsync<ExerciseRow>(
    `SELECT DISTINCT * FROM exercises WHERE ${conditions} ORDER BY name`,
    params
  );
  return rows.map(rowToExercise);
}

export async function getFavoriteIds(db: SQLiteDatabase): Promise<Set<string>> {
  const rows = await db.getAllAsync<{ exercise_id: string }>('SELECT exercise_id FROM favorites');
  return new Set(rows.map((r) => r.exercise_id));
}

export async function toggleFavorite(db: SQLiteDatabase, exerciseId: string): Promise<boolean> {
  const existing = await db.getFirstAsync<{ exercise_id: string }>(
    'SELECT exercise_id FROM favorites WHERE exercise_id = ?',
    [exerciseId]
  );

  if (existing) {
    await db.runAsync('DELETE FROM favorites WHERE exercise_id = ?', [exerciseId]);
    return false;
  } else {
    await db.runAsync('INSERT INTO favorites (exercise_id) VALUES (?)', [exerciseId]);
    return true;
  }
}

export async function getFavoriteExercises(db: SQLiteDatabase): Promise<Exercise[]> {
  const rows = await db.getAllAsync<ExerciseRow>(
    `SELECT e.* FROM exercises e
     INNER JOIN favorites f ON e.id = f.exercise_id
     ORDER BY f.created_at DESC`
  );
  return rows.map(rowToExercise);
}

// ─── Routine Types ───────────────────────────────────────────────────

export interface Routine {
  id: string;
  name: string;
  description: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface RoutineExercise {
  id: string;
  routineId: string;
  exerciseId: string;
  orderIndex: number;
  targetSets: number | null;
  targetReps: number | null;
  targetWeight: number | null;
  notes: string | null;
  /** Joined exercise data (optional, populated by getRoutineWithExercises) */
  exercise?: Exercise;
}

interface RoutineRow {
  id: string;
  name: string;
  description: string | null;
  created_at: number;
  updated_at: number;
}

interface RoutineExerciseRow {
  id: string;
  routine_id: string;
  exercise_id: string;
  order_index: number;
  target_sets: number | null;
  target_reps: number | null;
  target_weight: number | null;
  notes: string | null;
}

function rowToRoutine(row: RoutineRow): Routine {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToRoutineExercise(row: RoutineExerciseRow): RoutineExercise {
  return {
    id: row.id,
    routineId: row.routine_id,
    exerciseId: row.exercise_id,
    orderIndex: row.order_index,
    targetSets: row.target_sets,
    targetReps: row.target_reps,
    targetWeight: row.target_weight,
    notes: row.notes,
  };
}

// ─── Routine CRUD ────────────────────────────────────────────────────

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export async function getAllRoutines(db: SQLiteDatabase): Promise<Routine[]> {
  const rows = await db.getAllAsync<RoutineRow>(
    'SELECT * FROM routines ORDER BY updated_at DESC'
  );
  return rows.map(rowToRoutine);
}

export async function getRoutineById(
  db: SQLiteDatabase,
  id: string
): Promise<Routine | null> {
  const row = await db.getFirstAsync<RoutineRow>(
    'SELECT * FROM routines WHERE id = ?',
    [id]
  );
  return row ? rowToRoutine(row) : null;
}

export async function createRoutine(
  db: SQLiteDatabase,
  name: string,
  description?: string
): Promise<Routine> {
  const id = generateId();
  await db.runAsync(
    'INSERT INTO routines (id, name, description) VALUES (?, ?, ?)',
    [id, name, description ?? null]
  );
  const routine = await getRoutineById(db, id);
  return routine!;
}

export async function updateRoutine(
  db: SQLiteDatabase,
  id: string,
  updates: { name?: string; description?: string | null }
): Promise<void> {
  const fields: string[] = ['updated_at = unixepoch()'];
  const values: (string | null)[] = [];

  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description);
  }

  values.push(id);
  await db.runAsync(
    `UPDATE routines SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
}

export async function deleteRoutine(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync('DELETE FROM routines WHERE id = ?', [id]);
}

// ─── Routine Exercises ───────────────────────────────────────────────

export async function getRoutineExercises(
  db: SQLiteDatabase,
  routineId: string
): Promise<RoutineExercise[]> {
  const rows = await db.getAllAsync<RoutineExerciseRow>(
    'SELECT * FROM routine_exercises WHERE routine_id = ? ORDER BY order_index',
    [routineId]
  );
  return rows.map(rowToRoutineExercise);
}

/** Get routine exercises with full exercise data joined. */
export async function getRoutineWithExercises(
  db: SQLiteDatabase,
  routineId: string
): Promise<RoutineExercise[]> {
  const rows = await db.getAllAsync<RoutineExerciseRow & ExerciseRow>(
    `SELECT re.*, e.id AS e_id, e.name AS e_name, e.force AS e_force,
            e.level AS e_level, e.mechanic AS e_mechanic,
            e.equipment AS e_equipment, e.primary_muscles AS e_primary_muscles,
            e.secondary_muscles AS e_secondary_muscles,
            e.instructions AS e_instructions, e.category AS e_category,
            e.images AS e_images, e.youtube_id AS e_youtube_id
     FROM routine_exercises re
     JOIN exercises e ON re.exercise_id = e.id
     WHERE re.routine_id = ?
     ORDER BY re.order_index`,
    [routineId]
  );

  return rows.map((row) => ({
    ...rowToRoutineExercise(row),
    exercise: rowToExercise({
      id: (row as any).e_id,
      name: (row as any).e_name,
      force: (row as any).e_force,
      level: (row as any).e_level,
      mechanic: (row as any).e_mechanic,
      equipment: (row as any).e_equipment,
      primary_muscles: (row as any).e_primary_muscles,
      secondary_muscles: (row as any).e_secondary_muscles,
      instructions: (row as any).e_instructions,
      category: (row as any).e_category,
      images: (row as any).e_images,
      youtube_id: (row as any).e_youtube_id,
    }),
  }));
}

export async function addExerciseToRoutine(
  db: SQLiteDatabase,
  routineId: string,
  exerciseId: string,
  options?: {
    targetSets?: number;
    targetReps?: number;
    targetWeight?: number;
    notes?: string;
  }
): Promise<RoutineExercise> {
  const id = generateId();

  // Get next order_index
  const last = await db.getFirstAsync<{ max_idx: number | null }>(
    'SELECT MAX(order_index) AS max_idx FROM routine_exercises WHERE routine_id = ?',
    [routineId]
  );
  const orderIndex = (last?.max_idx ?? -1) + 1;

  await db.runAsync(
    `INSERT INTO routine_exercises (id, routine_id, exercise_id, order_index, target_sets, target_reps, target_weight, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      routineId,
      exerciseId,
      orderIndex,
      options?.targetSets ?? null,
      options?.targetReps ?? null,
      options?.targetWeight ?? null,
      options?.notes ?? null,
    ]
  );

  // Update routine's updated_at
  await db.runAsync(
    'UPDATE routines SET updated_at = unixepoch() WHERE id = ?',
    [routineId]
  );

  return {
    id,
    routineId,
    exerciseId,
    orderIndex,
    targetSets: options?.targetSets ?? null,
    targetReps: options?.targetReps ?? null,
    targetWeight: options?.targetWeight ?? null,
    notes: options?.notes ?? null,
  };
}

export async function updateRoutineExercise(
  db: SQLiteDatabase,
  id: string,
  updates: {
    targetSets?: number | null;
    targetReps?: number | null;
    targetWeight?: number | null;
    notes?: string | null;
  }
): Promise<void> {
  const fields: string[] = [];
  const values: (number | string | null)[] = [];

  if (updates.targetSets !== undefined) {
    fields.push('target_sets = ?');
    values.push(updates.targetSets);
  }
  if (updates.targetReps !== undefined) {
    fields.push('target_reps = ?');
    values.push(updates.targetReps);
  }
  if (updates.targetWeight !== undefined) {
    fields.push('target_weight = ?');
    values.push(updates.targetWeight);
  }
  if (updates.notes !== undefined) {
    fields.push('notes = ?');
    values.push(updates.notes);
  }

  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(
    `UPDATE routine_exercises SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
}

export async function removeExerciseFromRoutine(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync('DELETE FROM routine_exercises WHERE id = ?', [id]);
}

export async function reorderRoutineExercises(
  db: SQLiteDatabase,
  routineId: string,
  orderedIds: string[]
): Promise<void> {
  for (let i = 0; i < orderedIds.length; i++) {
    await db.runAsync(
      'UPDATE routine_exercises SET order_index = ? WHERE id = ? AND routine_id = ?',
      [i, orderedIds[i], routineId]
    );
  }
}

/** Get the number of exercises in a routine. */
export async function getRoutineExerciseCount(
  db: SQLiteDatabase,
  routineId: string
): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM routine_exercises WHERE routine_id = ?',
    [routineId]
  );
  return row?.count ?? 0;
}

// ─── Workout Session Types ───────────────────────────────────────────

export interface WorkoutSession {
  id: string;
  routineId: string | null;
  name: string;
  startedAt: number;
  completedAt: number | null;
  notes: string | null;
}

export interface WorkoutSessionWithStats extends WorkoutSession {
  exerciseCount: number;
  totalSets: number;
  totalVolume: number;
  totalDuration: number;
}

export interface ExerciseLog {
  id: string;
  sessionId: string;
  exerciseId: string;
  exerciseOrder: number;
  setNumber: number;
  reps: number | null;
  weight: number | null;
  durationSeconds: number | null;
  completedAt: number;
  isCompleted: boolean;
}

/** Exercise logs grouped by exercise with joined exercise data. */
export interface ExerciseLogGroup {
  exerciseId: string;
  exerciseOrder: number;
  exercise: Exercise | null;
  sets: ExerciseLog[];
}

interface WorkoutSessionRow {
  id: string;
  routine_id: string | null;
  name: string;
  started_at: number;
  completed_at: number | null;
  notes: string | null;
}

interface WorkoutSessionStatsRow extends WorkoutSessionRow {
  exercise_count: number;
  total_sets: number;
  total_volume: number;
  total_duration: number;
}

interface ExerciseLogRow {
  id: string;
  session_id: string;
  exercise_id: string;
  exercise_order: number;
  set_number: number;
  reps: number | null;
  weight: number | null;
  duration_seconds: number | null;
  completed_at: number;
  is_completed: number;
}

function rowToWorkoutSession(row: WorkoutSessionRow): WorkoutSession {
  return {
    id: row.id,
    routineId: row.routine_id,
    name: row.name,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    notes: row.notes,
  };
}

function rowToWorkoutSessionWithStats(row: WorkoutSessionStatsRow): WorkoutSessionWithStats {
  return {
    ...rowToWorkoutSession(row),
    exerciseCount: row.exercise_count,
    totalSets: row.total_sets,
    totalVolume: row.total_volume ?? 0,
    totalDuration: row.total_duration ?? 0,
  };
}

function rowToExerciseLog(row: ExerciseLogRow): ExerciseLog {
  return {
    id: row.id,
    sessionId: row.session_id,
    exerciseId: row.exercise_id,
    exerciseOrder: row.exercise_order,
    setNumber: row.set_number,
    reps: row.reps,
    weight: row.weight,
    durationSeconds: row.duration_seconds,
    completedAt: row.completed_at,
    isCompleted: row.is_completed === 1,
  };
}

// ─── Workout Session CRUD ────────────────────────────────────────────

export async function createWorkoutSession(
  db: SQLiteDatabase,
  name: string,
  routineId?: string | null
): Promise<WorkoutSession> {
  const id = generateId();
  const startedAt = Math.floor(Date.now() / 1000);
  await db.runAsync(
    `INSERT INTO workout_sessions (id, routine_id, name, started_at)
     VALUES (?, ?, ?, ?)`,
    [id, routineId ?? null, name, startedAt]
  );
  return {
    id,
    routineId: routineId ?? null,
    name,
    startedAt,
    completedAt: null,
    notes: null,
  };
}

export async function getActiveSession(
  db: SQLiteDatabase
): Promise<WorkoutSession | null> {
  const row = await db.getFirstAsync<WorkoutSessionRow>(
    'SELECT * FROM workout_sessions WHERE completed_at IS NULL ORDER BY started_at DESC LIMIT 1'
  );
  return row ? rowToWorkoutSession(row) : null;
}

export async function completeWorkoutSession(
  db: SQLiteDatabase,
  sessionId: string,
  notes?: string | null
): Promise<void> {
  const completedAt = Math.floor(Date.now() / 1000);
  await db.runAsync(
    `UPDATE workout_sessions SET completed_at = ?, notes = COALESCE(?, notes) WHERE id = ?`,
    [completedAt, notes ?? null, sessionId]
  );
}

export async function updateSessionName(
  db: SQLiteDatabase,
  sessionId: string,
  name: string
): Promise<void> {
  await db.runAsync(
    'UPDATE workout_sessions SET name = ? WHERE id = ?',
    [name, sessionId]
  );
}

export async function updateSessionNotes(
  db: SQLiteDatabase,
  sessionId: string,
  notes: string | null
): Promise<void> {
  await db.runAsync(
    'UPDATE workout_sessions SET notes = ? WHERE id = ?',
    [notes, sessionId]
  );
}

export async function deleteWorkoutSession(
  db: SQLiteDatabase,
  sessionId: string
): Promise<void> {
  await db.runAsync('DELETE FROM workout_sessions WHERE id = ?', [sessionId]);
}

export async function getWorkoutSessionById(
  db: SQLiteDatabase,
  sessionId: string
): Promise<WorkoutSessionWithStats | null> {
  const row = await db.getFirstAsync<WorkoutSessionStatsRow>(
    `SELECT ws.*,
            COUNT(DISTINCT el.exercise_id) AS exercise_count,
            COUNT(CASE WHEN el.is_completed = 1 THEN 1 END) AS total_sets,
            COALESCE(SUM(CASE WHEN el.is_completed = 1 THEN COALESCE(el.weight, 0) * COALESCE(el.reps, 0) END), 0) AS total_volume,
            CASE WHEN ws.completed_at IS NOT NULL
              THEN ws.completed_at - ws.started_at
              ELSE CAST(strftime('%s', 'now') AS INTEGER) - ws.started_at
            END AS total_duration
     FROM workout_sessions ws
     LEFT JOIN exercise_logs el ON el.session_id = ws.id
     WHERE ws.id = ?
     GROUP BY ws.id`,
    [sessionId]
  );
  return row ? rowToWorkoutSessionWithStats(row) : null;
}

export async function getWorkoutSessions(
  db: SQLiteDatabase,
  limit: number = 20,
  offset: number = 0
): Promise<WorkoutSessionWithStats[]> {
  const rows = await db.getAllAsync<WorkoutSessionStatsRow>(
    `SELECT ws.*,
            COUNT(DISTINCT el.exercise_id) AS exercise_count,
            COUNT(CASE WHEN el.is_completed = 1 THEN 1 END) AS total_sets,
            COALESCE(SUM(CASE WHEN el.is_completed = 1 THEN COALESCE(el.weight, 0) * COALESCE(el.reps, 0) END), 0) AS total_volume,
            CASE WHEN ws.completed_at IS NOT NULL
              THEN ws.completed_at - ws.started_at
              ELSE 0
            END AS total_duration
     FROM workout_sessions ws
     LEFT JOIN exercise_logs el ON el.session_id = ws.id
     WHERE ws.completed_at IS NOT NULL
     GROUP BY ws.id
     ORDER BY ws.started_at DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  return rows.map(rowToWorkoutSessionWithStats);
}

// ─── Exercise Logs CRUD ──────────────────────────────────────────────

export async function addExerciseLog(
  db: SQLiteDatabase,
  sessionId: string,
  exerciseId: string,
  exerciseOrder: number,
  setNumber: number,
  data?: { reps?: number | null; weight?: number | null; durationSeconds?: number | null }
): Promise<ExerciseLog> {
  const id = generateId();
  await db.runAsync(
    `INSERT INTO exercise_logs (id, session_id, exercise_id, exercise_order, set_number, reps, weight, duration_seconds, is_completed)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [
      id,
      sessionId,
      exerciseId,
      exerciseOrder,
      setNumber,
      data?.reps ?? null,
      data?.weight ?? null,
      data?.durationSeconds ?? null,
    ]
  );
  return {
    id,
    sessionId,
    exerciseId,
    exerciseOrder,
    setNumber,
    reps: data?.reps ?? null,
    weight: data?.weight ?? null,
    durationSeconds: data?.durationSeconds ?? null,
    completedAt: Math.floor(Date.now() / 1000),
    isCompleted: false,
  };
}

export async function updateExerciseLog(
  db: SQLiteDatabase,
  logId: string,
  updates: {
    reps?: number | null;
    weight?: number | null;
    durationSeconds?: number | null;
    isCompleted?: boolean;
  }
): Promise<void> {
  const fields: string[] = [];
  const values: (number | string | null)[] = [];

  if (updates.reps !== undefined) {
    fields.push('reps = ?');
    values.push(updates.reps);
  }
  if (updates.weight !== undefined) {
    fields.push('weight = ?');
    values.push(updates.weight);
  }
  if (updates.durationSeconds !== undefined) {
    fields.push('duration_seconds = ?');
    values.push(updates.durationSeconds);
  }
  if (updates.isCompleted !== undefined) {
    fields.push('is_completed = ?');
    values.push(updates.isCompleted ? 1 : 0);
  }

  if (fields.length === 0) return;

  values.push(logId);
  await db.runAsync(
    `UPDATE exercise_logs SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
}

export async function deleteExerciseLog(
  db: SQLiteDatabase,
  logId: string
): Promise<void> {
  await db.runAsync('DELETE FROM exercise_logs WHERE id = ?', [logId]);
}

export async function getSessionExerciseLogs(
  db: SQLiteDatabase,
  sessionId: string
): Promise<ExerciseLog[]> {
  const rows = await db.getAllAsync<ExerciseLogRow>(
    `SELECT * FROM exercise_logs
     WHERE session_id = ?
     ORDER BY exercise_order, set_number`,
    [sessionId]
  );
  return rows.map(rowToExerciseLog);
}

export async function getSessionExerciseIds(
  db: SQLiteDatabase,
  sessionId: string
): Promise<string[]> {
  const rows = await db.getAllAsync<{ exercise_id: string }>(
    'SELECT DISTINCT exercise_id FROM exercise_logs WHERE session_id = ? ORDER BY exercise_order',
    [sessionId]
  );
  return rows.map((r) => r.exercise_id);
}

/** Get the next exercise_order value for a session. */
export async function getNextExerciseOrder(
  db: SQLiteDatabase,
  sessionId: string
): Promise<number> {
  const row = await db.getFirstAsync<{ max_order: number | null }>(
    'SELECT MAX(exercise_order) AS max_order FROM exercise_logs WHERE session_id = ?',
    [sessionId]
  );
  return (row?.max_order ?? -1) + 1;
}

/** Get the next set_number for a given exercise within a session. */
export async function getNextSetNumber(
  db: SQLiteDatabase,
  sessionId: string,
  exerciseId: string
): Promise<number> {
  const row = await db.getFirstAsync<{ max_set: number | null }>(
    'SELECT MAX(set_number) AS max_set FROM exercise_logs WHERE session_id = ? AND exercise_id = ?',
    [sessionId, exerciseId]
  );
  return (row?.max_set ?? 0) + 1;
}

/** Group logs by exercise with joined exercise data. */
export async function getSessionLogGroups(
  db: SQLiteDatabase,
  sessionId: string
): Promise<ExerciseLogGroup[]> {
  const logs = await getSessionExerciseLogs(db, sessionId);
  if (logs.length === 0) return [];

  // Get unique exercise IDs preserving exercise_order
  const exerciseIds = [...new Set(logs.map((l) => l.exerciseId))];

  // Fetch exercise data for all
  const exercises = await Promise.all(
    exerciseIds.map((id) => getExerciseById(db, id))
  );
  const exerciseMap = new Map(
    exercises.filter(Boolean).map((e) => [e!.id, e!])
  );

  // Group logs by exercise
  const groups: ExerciseLogGroup[] = [];
  const groupMap = new Map<string, ExerciseLogGroup>();

  for (const log of logs) {
    let group = groupMap.get(log.exerciseId);
    if (!group) {
      group = {
        exerciseId: log.exerciseId,
        exerciseOrder: log.exerciseOrder,
        exercise: exerciseMap.get(log.exerciseId) ?? null,
        sets: [],
      };
      groupMap.set(log.exerciseId, group);
      groups.push(group);
    }
    group.sets.push(log);
  }

  return groups.sort((a, b) => a.exerciseOrder - b.exerciseOrder);
}

/**
 * Pre-fill a workout session with exercises from a routine.
 * Creates one empty set per exercise so the user has a starting point.
 */
export async function prefillSessionFromRoutine(
  db: SQLiteDatabase,
  sessionId: string,
  routineId: string
): Promise<void> {
  const routineExercises = await getRoutineExercises(db, routineId);

  for (let i = 0; i < routineExercises.length; i++) {
    const re = routineExercises[i];
    const numSets = re.targetSets ?? 1;
    for (let s = 1; s <= numSets; s++) {
      await addExerciseLog(db, sessionId, re.exerciseId, i, s, {
        reps: re.targetReps,
        weight: re.targetWeight,
      });
    }
  }
}
