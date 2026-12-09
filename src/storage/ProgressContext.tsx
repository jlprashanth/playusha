import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { clearAllProgress, getAllProgress, setLessonStatus, type LessonProgress, type LessonStatus } from './db';

interface ProgressValue {
  progress: Record<string, LessonProgress>;
  ready: boolean;
  setStatus: (lessonId: string, status: LessonStatus) => Promise<void>;
  /** Dev tool only. */
  resetAll: () => Promise<void>;
}

const ProgressContext = createContext<ProgressValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Record<string, LessonProgress>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getAllProgress().then((p) => {
      setProgress(p);
      setReady(true);
    });
  }, []);

  const setStatus = useCallback(async (lessonId: string, status: LessonStatus) => {
    const saved = await setLessonStatus(lessonId, status);
    setProgress((p) => ({ ...p, [lessonId]: saved }));
  }, []);

  const resetAll = useCallback(async () => {
    await clearAllProgress();
    setProgress({});
  }, []);

  return <ProgressContext.Provider value={{ progress, ready, setStatus, resetAll }}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressValue {
  const v = useContext(ProgressContext);
  if (!v) throw new Error('useProgress must be used inside ProgressProvider');
  return v;
}
