import type { StudyDirection, VocabLang, VocabWord } from '../types/vocabGame';

const LANG_KEY = 'lingo_lang_v1';
const AUTO_SPEAK_KEY = 'lingo_autospeak_v1';
const FLASH_DIR_KEY = 'lingo_flash_dir_v1';
const QUIZ_DIR_KEY = 'lingo_quiz_dir_v1';
const FLASH_KNOWN_KEY = 'lingo_flash_known_dir_v1';
const QUIZ_BEST_KEY = 'lingo_quiz_best_v1';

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

export function loadAutoSpeak(): boolean {
  try {
    const val = localStorage.getItem(AUTO_SPEAK_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function saveAutoSpeak(enabled: boolean): void {
  try {
    localStorage.setItem(AUTO_SPEAK_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
}

export function loadDirection(mode: 'flash' | 'quiz'): StudyDirection {
  try {
    const key = mode === 'flash' ? FLASH_DIR_KEY : QUIZ_DIR_KEY;
    return localStorage.getItem(key) === 'tr-to-en' ? 'tr-to-en' : 'en-to-tr';
  } catch {
    return 'en-to-tr';
  }
}

export function saveDirection(mode: 'flash' | 'quiz', dir: StudyDirection): void {
  try {
    const key = mode === 'flash' ? FLASH_DIR_KEY : QUIZ_DIR_KEY;
    localStorage.setItem(key, dir);
  } catch {
    // ignore storage errors
  }
}

export type FlashKnownMap = Record<string, number[]>;

export function flashKnownKey(unitId: number, dir: StudyDirection): string {
  return `u${unitId}_${dir}`;
}

export function loadFlashKnownMap(): FlashKnownMap {
  try {
    const raw = localStorage.getItem(FLASH_KNOWN_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as FlashKnownMap) : {};
  } catch {
    return {};
  }
}

export function saveFlashKnownMap(map: FlashKnownMap): void {
  try {
    localStorage.setItem(FLASH_KNOWN_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export type QuizBestMap = Record<number, number>;

export function loadQuizBestMap(): QuizBestMap {
  try {
    const raw = localStorage.getItem(QUIZ_BEST_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as QuizBestMap) : {};
  } catch {
    return {};
  }
}

export function saveQuizBestMap(map: QuizBestMap): void {
  try {
    localStorage.setItem(QUIZ_BEST_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}
