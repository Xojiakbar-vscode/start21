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

export type VocabActivity =
  | 'menu'
  | 'flash'
  | 'match'
  | 'spell'
  | 'quiz'
  | 'say'
  | 'list'
  | 'board'
  | 'result';

export type VocabGameMeta = {
  act: string;
  ok: number;
  total: number;
};

export type VocabGameResult = {
  title: string;
  text: string;
  meta: VocabGameMeta;
  replayActivity: Exclude<VocabActivity, 'menu' | 'board' | 'result' | 'list'>;
};

export type VocabProfile = {
  name: string;
  lang: VocabLang;
  englishOnly: boolean;
};
