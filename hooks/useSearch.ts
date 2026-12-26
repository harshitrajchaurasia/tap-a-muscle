import { useMemo, useState, useEffect } from 'react';
import Fuse, { type IFuseOptions } from 'fuse.js';
import type { Exercise } from '@/db/queries';

const fuseOptions: IFuseOptions<Exercise> = {
  keys: [
    { name: 'name', weight: 0.5 },
    { name: 'primaryMuscles', weight: 0.3 },
    { name: 'equipment', weight: 0.1 },
    { name: 'category', weight: 0.1 },
  ],
  threshold: 0.4,
  includeScore: true,
};

export function useSearch(exercises: Exercise[], query: string) {
  const fuse = useMemo(() => new Fuse(exercises, fuseOptions), [exercises]);
  const [results, setResults] = useState<Exercise[]>([]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const fuseResults = fuse.search(query);
    setResults(fuseResults.map((r) => r.item));
  }, [fuse, query]);

  return results;
}
