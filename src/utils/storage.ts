import type { UserProgressState, LessonProgress } from '../types/progress';

const STORAGE_KEY = 'lingo_user_progress_v1';
const LEGACY_STORAGE_KEY = 'start21_user_progress_v1';

const defaultState: UserProgressState = {
  lessons: {},
  examHistory: [],
  streakDays: 1,
  lastActiveDate: new Date().toISOString().split('T')[0],
  retryQueue: [],
};

export function loadUserProgress(): UserProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed,
      lessons: parsed.lessons || {},
      examHistory: parsed.examHistory || [],
      retryQueue: parsed.retryQueue || [],
    };
  } catch (error) {
    console.error('Failed to load progress from localStorage', error);
    return defaultState;
  }
}

export function saveUserProgress(state: UserProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save progress to localStorage', error);
  }
}

export function calculateOverallProgress(
  lessons: Record<number, LessonProgress>,
  totalLessons: number = 26
): number {
  const lessonIds = Object.keys(lessons);
  if (lessonIds.length === 0) return 0;
  
  let totalPoints = 0;
  for (let i = 1; i <= totalLessons; i++) {
    const p = lessons[i];
    if (p) {
      // average of sentence practice, worksheet, and exam scores
      const avg = (p.sentenceScore + p.worksheetScore + p.vocabScore) / 3;
      totalPoints += avg;
    }
  }
  
  return Math.min(100, Math.round(totalPoints / totalLessons));
}
