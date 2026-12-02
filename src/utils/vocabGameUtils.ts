import type { VocabLang, VocabWord } from '../types/vocabGame';

const LANG_KEY = 'lingo_lang_v1';

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getTranslation(word: VocabWord, lang: VocabLang): string {
  return lang === 'ru' ? word.ru : word.uz;
}

export function speakVocabWord(text: string, speakFn: (t: string) => void): void {
  speakFn(text.replace(/ \/ /g, ' or '));
}

export function loadSavedLang(): VocabLang {
  try {
    return localStorage.getItem(LANG_KEY) === 'ru' ? 'ru' : 'uz';
  } catch {
    return 'uz';
  }
}

export function saveLang(lang: VocabLang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore storage errors
  }
}
