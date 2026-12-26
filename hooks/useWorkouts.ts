import {
    addExerciseLog,
    completeWorkoutSession,
    createWorkoutSession,
    deleteExerciseLog,
    deleteWorkoutSession,
    getActiveSession,
    getNextExerciseOrder,
    getNextSetNumber,
    getSessionLogGroups,
    getWorkoutSessionById,
    getWorkoutSessions,
    prefillSessionFromRoutine,
    updateExerciseLog,
    updateSessionName,
    updateSessionNotes,
    type ExerciseLogGroup,
    type WorkoutSession,
    type WorkoutSessionWithStats,
} from '@/db/queries';
import { useWorkoutStore } from '@/stores/workoutStore';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

// ─── History Hook ────────────────────────────────────────────────────

/** Hook for listing completed workout sessions (history tab). */
export function useWorkoutHistory() {
  const db = useSQLiteContext();
  const [sessions, setSessions] = useState<WorkoutSessionWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const PAGE_SIZE = 20;

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await getWorkoutSessions(db, PAGE_SIZE, 0);
    setSessions(data);
    setHasMore(data.length >= PAGE_SIZE);
    setLoading(false);
  }, [db]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const loadMore = useCallback(async () => {
    if (!hasMore) return;
    const data = await getWorkoutSessions(db, PAGE_SIZE, sessions.length);
    // the list may have been loaded again meanwhile: the same page must not be added twice
    setSessions((prev) => (prev.length === sessions.length ? [...prev, ...data] : prev));
    setHasMore(data.length >= PAGE_SIZE);
  }, [db, sessions.length, hasMore]);

  const remove = useCallback(
    async (sessionId: string) => {
      await deleteWorkoutSession(db, sessionId);
      await refresh();
    },
    [db, refresh]
  );

  return { sessions, loading, hasMore, refresh, loadMore, remove };
}

// ─── Active Workout Hook ─────────────────────────────────────────────

/** Hook for managing the currently active workout session. */
export function useActiveWorkout() {
  const db = useSQLiteContext();
  const {
    activeSessionId,
    startTime,
    activeSessionName,
    setActiveSession,
    clearActiveSession,
  } = useWorkoutStore();

  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [logGroups, setLogGroups] = useState<ExerciseLogGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshLogs = useCallback(async () => {
    if (!activeSessionId) {
      setLogGroups([]);
      return;
    }
    const groups = await getSessionLogGroups(db, activeSessionId);
    setLogGroups(groups);
  }, [db, activeSessionId]);

  // Load session + logs on mount / when activeSessionId changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      if (activeSessionId) {
        const s = await getActiveSession(db);
        if (!cancelled) {
          setSession(s);
          if (s) {
            const groups = await getSessionLogGroups(db, s.id);
            if (!cancelled) setLogGroups(groups);
          }
        }
      } else {
        if (!cancelled) {
          setSession(null);
          setLogGroups([]);
        }
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [db, activeSessionId]);

  const startWorkout = useCallback(
    async (name: string, routineId?: string | null) => {
      const s = await createWorkoutSession(db, name, routineId);
      const startMs = s.startedAt * 1000;
      setActiveSession(s.id, startMs, s.name);
      setSession(s);

      // Pre-fill from routine if provided
      if (routineId) {
        await prefillSessionFromRoutine(db, s.id, routineId);
        const groups = await getSessionLogGroups(db, s.id);
        setLogGroups(groups);
      } else {
        setLogGroups([]);
      }

      return s;
    },
    [db, setActiveSession]
  );

  const addExercise = useCallback(
    async (exerciseId: string) => {
      if (!activeSessionId) return;
      const order = await getNextExerciseOrder(db, activeSessionId);
      // Add one empty set as starting point
      await addExerciseLog(db, activeSessionId, exerciseId, order, 1);
      await refreshLogs();
    },
    [db, activeSessionId, refreshLogs]
  );

  const addSet = useCallback(
    async (
      exerciseId: string,
      data?: { reps?: number | null; weight?: number | null; durationSeconds?: number | null }
    ) => {
      if (!activeSessionId) return;
      const setNum = await getNextSetNumber(db, activeSessionId, exerciseId);
      // Find exercise_order from existing logs
      const existingGroup = logGroups.find((g) => g.exerciseId === exerciseId);
      const order = existingGroup?.exerciseOrder ?? 0;
      await addExerciseLog(db, activeSessionId, exerciseId, order, setNum, data);
      await refreshLogs();
    },
    [db, activeSessionId, logGroups, refreshLogs]
  );

  const updateSet = useCallback(
    async (
      logId: string,
      updates: {
        reps?: number | null;
        weight?: number | null;
        durationSeconds?: number | null;
        isCompleted?: boolean;
      }
    ) => {
      await updateExerciseLog(db, logId, updates);
      await refreshLogs();
    },
    [db, refreshLogs]
  );

  const removeSet = useCallback(
    async (logId: string) => {
      await deleteExerciseLog(db, logId);
      await refreshLogs();
    },
    [db, refreshLogs]
  );

  const updateName = useCallback(
    async (name: string) => {
      if (!activeSessionId) return;
      await updateSessionName(db, activeSessionId, name);
      setSession((prev) => (prev ? { ...prev, name } : null));
    },
    [db, activeSessionId]
  );

  const completeWorkout = useCallback(
    async (notes?: string | null) => {
      if (!activeSessionId) return null;
      await completeWorkoutSession(db, activeSessionId, notes);
      const completed = await getWorkoutSessionById(db, activeSessionId);
      clearActiveSession();
      setSession(null);
      setLogGroups([]);
      return completed;
    },
    [db, activeSessionId, clearActiveSession]
  );

  const discardWorkout = useCallback(async () => {
    if (!activeSessionId) return;
    await deleteWorkoutSession(db, activeSessionId);
    clearActiveSession();
    setSession(null);
    setLogGroups([]);
  }, [db, activeSessionId, clearActiveSession]);

  return {
    session,
    logGroups,
    loading,
    isActive: !!activeSessionId,
    startTime,
    activeSessionName,
    refreshLogs,
    startWorkout,
    addExercise,
    addSet,
    updateSet,
    removeSet,
    updateName,
    completeWorkout,
    discardWorkout,
  };
}

// ─── Workout Detail Hook ─────────────────────────────────────────────

/** Hook for viewing a completed workout session's details. */
export function useWorkoutDetail(sessionId: string | null) {
  const db = useSQLiteContext();
  const [session, setSession] = useState<WorkoutSessionWithStats | null>(null);
  const [logGroups, setLogGroups] = useState<ExerciseLogGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!sessionId) {
      setSession(null);
      setLogGroups([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const [s, groups] = await Promise.all([
      getWorkoutSessionById(db, sessionId),
      getSessionLogGroups(db, sessionId),
    ]);
    setSession(s);
    setLogGroups(groups);
    setLoading(false);
  }, [db, sessionId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateNotes = useCallback(
    async (notes: string | null) => {
      if (!sessionId) return;
      await updateSessionNotes(db, sessionId, notes);
      await refresh();
    },
    [db, sessionId, refresh]
  );

  const remove = useCallback(async () => {
    if (!sessionId) return;
    await deleteWorkoutSession(db, sessionId);
  }, [db, sessionId]);

  return { session, logGroups, loading, refresh, updateNotes, remove };
}
