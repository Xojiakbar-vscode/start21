export type VocabWord = {
  id: number;
  en: string;
  pos: string;
  emoji: string;
  ru: string;
  uz: string;
  ex: string;
  groupIndex: number;
};

export type VocabUnit = {
  id: number;
  title: string;
  groups: string[];
  words: VocabWord[];
};

export type VocabLang = 'uz' | 'ru';

export type QuizFlashMode = 'flash' | 'quiz';

export type StudyDirection = 'en-to-tr' | 'tr-to-en';

export type UnitModeProgress = {
  currentStage: number; // 1..10
  completedStages: number[]; // completed stage numbers 1..10
  stageKnownIds: Record<number, number[]>; // used by flashcards per stage
};
