import { useState, useEffect } from 'react';
import type { LessonData, LessonMeta } from '../types/lesson';
import lessonsMetadata from '../data/lessons.json';

export function useLesson(lessonId?: number) {
  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!lessonId) {
      setLesson(null);
      setLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    // Dynamic lazy-import of the requested lesson JSON file
    const formattedId = String(lessonId).padStart(2, '0');
    
    import(`../data/lessons/lesson-${formattedId}.json`)
      .then((module) => {
        if (isMounted) {
          setLesson(module.default || module);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error(`Error loading lesson ${lessonId}:`, err);
        if (isMounted) {
          setError("Bu dars ma'lumotlarini yuklashda xatolik yuz berdi.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [lessonId]);

  return {
    lesson,
    loading,
    error,
    allLessonsMeta: lessonsMetadata as LessonMeta[],
  };
}
