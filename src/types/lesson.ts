export type VocabularyItem = {
  id: number;
  english: string;
  uzbek: string;
  pronunciation?: string;
  example?: string;
};

export type SentenceQuestion = {
  id: number;
  uzbek: string;
  answers: string[];
  hint?: string;
};

export type WorksheetType = 
  | "fill_blank"
  | "multiple_blanks"
  | "sentence_writing"
  | "word_translation"
  | "choose_answer"
  | "mixed";

export type WorksheetQuestion = {
  id: number;
  type: WorksheetType;
  question?: string;
  uzbek?: string;
  options?: string[];
  answers: string[];
  instruction?: string;
};

export type LessonData = {
  id: number;
  title: string;
  description: string;
  category?: string;
  grammarNotes?: string[];
  vocabulary: VocabularyItem[];
  sentences: SentenceQuestion[];
  worksheet: WorksheetQuestion[];
};

export type LessonMeta = {
  id: number;
  title: string;
  description: string;
  category?: string;
  vocabCount: number;
  sentenceCount: number;
  worksheetCount: number;
};
