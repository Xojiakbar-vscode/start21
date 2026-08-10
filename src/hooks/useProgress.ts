import { useState, useEffect, useCallback } from 'react';
import type { UserProgressState, LessonProgress, ExamResultRecord } from '../types/progress';
import { loadUserProgress, saveUserProgress } from '../utils/storage';

export function useProgress() {
  const [progress, setProgress] = useState<UserProgressState>(loadUserProgress);

  // Sync state to localStorage whenever it updates
  useEffect(() => {
    saveUserProgress(progress);
  }, [progress]);

  // Update streak on mount
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (progress.lastActiveDate !== today) {
      const last = new Date(progress.lastActiveDate);
      const now = new Date(today);
      const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 3600 * 24));
      
      let newStreak = progress.streakDays;
      if (diffDays === 1) {
        newStreak += 1;
      } else if (diffDays > 1) {
        newStreak = 1;
      }

      setProgress(prev => ({
        ...prev,
        streakDays: newStreak,
        lastActiveDate: today,
      }));
    }
  }, []);

  const getLessonProgress = useCallback((lessonId: number): LessonProgress => {
    return progress.lessons[lessonId] || {
      lessonId,
      completed: false,
      vocabScore: 0,
      sentenceScore: 0,
      worksheetScore: 0,
      examScore: 0,
    };
  }, [progress.lessons]);

  const updateLessonSectionScore = useCallback((
    lessonId: number,
    section: 'vocab' | 'sentence' | 'worksheet' | 'exam',
    score: number
  ) => {
    setProgress(prev => {
      const existing = prev.lessons[lessonId] || {
        lessonId,
        completed: false,
        vocabScore: 0,
        sentenceScore: 0,
        worksheetScore: 0,
        examScore: 0,
      };

      const updated = { ...existing };
      if (section === 'vocab') updated.vocabScore = Math.max(existing.vocabScore, score);
      if (section === 'sentence') updated.sentenceScore = Math.max(existing.sentenceScore, score);
      if (section === 'worksheet') updated.worksheetScore = Math.max(existing.worksheetScore, score);
      if (section === 'exam') updated.examScore = Math.max(existing.examScore, score);

      // Consider completed if sentenceScore >= 70 and worksheetScore >= 70
      if (updated.sentenceScore >= 70 || updated.worksheetScore >= 70) {
        updated.completed = true;
      }

      updated.lastPracticed = new Date().toISOString();

      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: updated,
        },
      };
    });
  }, []);

  const saveExamResult = useCallback((record: ExamResultRecord) => {
    setProgress(prev => ({
      ...prev,
      examHistory: [record, ...prev.examHistory].slice(0, 50), // keep last 50
    }));

    if (record.lessonId) {
      updateLessonSectionScore(record.lessonId, 'exam', record.scorePercentage);
    }
  }, [updateLessonSectionScore]);

  const addToRetryQueue = useCallback((items: Array<{ lessonId: number; questionId: number; uzbek: string; correctAnswers: string[] }>) => {
    setProgress(prev => {
      const existing = [...prev.retryQueue];
      for (const item of items) {
        if (!existing.some(x => x.lessonId === item.lessonId && x.questionId === item.questionId)) {
          existing.push(item);
        }
      }
      return { ...prev, retryQueue: existing };
    });
  }, []);

  const removeFromRetryQueue = useCallback((lessonId: number, questionId: number) => {
    setProgress(prev => ({
      ...prev,
      retryQueue: prev.retryQueue.filter(x => !(x.lessonId === lessonId && x.questionId === questionId)),
    }));
  }, []);

  const clearAllProgress = useCallback(() => {
    const resetState: UserProgressState = {
      lessons: {},
      examHistory: [],
      streakDays: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      retryQueue: [],
    };
    setProgress(resetState);
    saveUserProgress(resetState);
  }, []);

  return {
    progress,
    getLessonProgress,
    updateLessonSectionScore,
    saveExamResult,
    addToRetryQueue,
    removeFromRetryQueue,
    clearAllProgress,
  };
}
