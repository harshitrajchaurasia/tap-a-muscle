import { getAllExercises, getExercisesByMuscle, getExercisesByMuscles, type Exercise } from '@/db/queries';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

export function useExercises() {
  const db = useSQLiteContext();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllExercises(db).then((data) => {
      setExercises(data);
      setLoading(false);
    });
  }, [db]);

  return { exercises, loading };
}

export function useExercisesByMuscle(muscle: string | null) {
  const db = useSQLiteContext();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!muscle) {
      setExercises([]);
      return;
    }
    setLoading(true);
    getExercisesByMuscle(db, muscle).then((data) => {
      setExercises(data);
      setLoading(false);
    });
  }, [db, muscle]);

  return { exercises, loading };
}

export function useExercisesByMuscles(muscles: string[]) {
  const db = useSQLiteContext();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(false);

  const key = muscles.join(',');

  useEffect(() => {
    if (muscles.length === 0) {
      setExercises([]);
      return;
    }
    setLoading(true);
    getExercisesByMuscles(db, muscles).then((data) => {
      setExercises(data);
      setLoading(false);
    });
  }, [db, key]);

  return { exercises, loading };
}
