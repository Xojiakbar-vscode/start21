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

export type StudyDirection = 'en-to-tr' | 'tr-to-en';
