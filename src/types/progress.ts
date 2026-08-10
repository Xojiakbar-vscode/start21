export type LessonProgress = {
  lessonId: number;
  completed: boolean;
  vocabScore: number;      // 0-100
  sentenceScore: number;   // 0-100
  worksheetScore: number;  // 0-100
  examScore: number;       // 0-100
  lastPracticed?: string;  // ISO string
};

export type ExamResultRecord = {
  id: string;
  timestamp: string;
  lessonId?: number; // null for overall exam
  totalQuestions: number;
  correctCount: number;
  scorePercentage: number;
  incorrectItems: Array<{
    questionId: number;
    uzbek: string;
    studentAnswer: string;
    correctAnswer: string;
  }>;
};

export type UserProgressState = {
  lessons: Record<number, LessonProgress>;
  examHistory: ExamResultRecord[];
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  retryQueue: Array<{
    lessonId: number;
    questionId: number;
    uzbek: string;
    correctAnswers: string[];
  }>;
};
