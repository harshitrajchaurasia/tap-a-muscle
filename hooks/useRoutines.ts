import {
    addExerciseToRoutine,
    createRoutine,
    deleteRoutine,
    getAllRoutines,
    getRoutineById,
    getRoutineWithExercises,
    removeExerciseFromRoutine,
    reorderRoutineExercises,
    updateRoutine,
    updateRoutineExercise,
    type Routine,
    type RoutineExercise,
} from '@/db/queries';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

/** A first routine for somebody who just wants to look around or get going. */
const STARTER: [exerciseId: string, targetSets: number, targetReps: number][] = [
  ['Goblet_Squat', 3, 10],
  ['Pushups', 3, 10],
  ['One-Arm_Dumbbell_Row', 3, 10],
  ['Dumbbell_Shoulder_Press', 3, 10],
  ['Crunches', 3, 15],
];

/** Hook for listing all routines. */
export function useRoutines() {
  const db = useSQLiteContext();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await getAllRoutines(db);
    setRoutines(data);
    setLoading(false);
  }, [db]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(
    async (name: string, description?: string) => {
      const routine = await createRoutine(db, name, description);
      await refresh();
      return routine;
    },
    [db, refresh]
  );

  const createStarter = useCallback(async () => {
    const routine = await createRoutine(db, 'Full Body Starter', 'Five exercises for the whole body. You need one pair of dumbbells.');
    for (const [id, targetSets, targetReps] of STARTER) await addExerciseToRoutine(db, routine.id, id, { targetSets, targetReps });
    return routine;
  }, [db]);

  const remove = useCallback(
    async (id: string) => {
      await deleteRoutine(db, id);
      await refresh();
    },
    [db, refresh]
  );

  return { routines, loading, refresh, create, createStarter, remove };
}

/** Hook for a single routine with its exercises. */
export function useRoutineDetail(routineId: string | null) {
  const db = useSQLiteContext();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!routineId) {
      setRoutine(null);
      setExercises([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const [r, exs] = await Promise.all([
      getRoutineById(db, routineId),
      getRoutineWithExercises(db, routineId),
    ]);
    setRoutine(r);
    setExercises(exs);
    setLoading(false);
  }, [db, routineId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const update = useCallback(
    async (updates: { name?: string; description?: string | null }) => {
      if (!routineId) return;
      await updateRoutine(db, routineId, updates);
      await refresh();
    },
    [db, routineId, refresh]
  );

  const addExercise = useCallback(
    async (
      exerciseId: string,
      options?: { targetSets?: number; targetReps?: number; targetWeight?: number; notes?: string }
    ) => {
      if (!routineId) return;
      await addExerciseToRoutine(db, routineId, exerciseId, options);
      await refresh();
    },
    [db, routineId, refresh]
  );

  const removeExercise = useCallback(
    async (routineExerciseId: string) => {
      await removeExerciseFromRoutine(db, routineExerciseId);
      await refresh();
    },
    [db, refresh]
  );

  const updateExercise = useCallback(
    async (
      routineExerciseId: string,
      updates: { targetSets?: number | null; targetReps?: number | null; targetWeight?: number | null; notes?: string | null }
    ) => {
      await updateRoutineExercise(db, routineExerciseId, updates);
      await refresh();
    },
    [db, refresh]
  );

  const reorder = useCallback(
    async (orderedIds: string[]) => {
      if (!routineId) return;
      await reorderRoutineExercises(db, routineId, orderedIds);
      await refresh();
    },
    [db, routineId, refresh]
  );

  return {
    routine,
    exercises,
    loading,
    refresh,
    update,
    addExercise,
    removeExercise,
    updateExercise,
    reorder,
  };
}
