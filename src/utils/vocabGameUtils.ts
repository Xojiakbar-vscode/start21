import type { VocabLang, VocabWord } from '../types/vocabGame';

const LANG_KEY = 'lingo_lang_v1';
const AUTO_SPEAK_KEY = 'lingo_autospeak_v1';
const FLASH_KNOWN_PREFIX = 'lingo_flash_known_v1_u';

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

export function loadKnownWordIds(unitId: number): number[] {
  try {
    const raw = localStorage.getItem(`${FLASH_KNOWN_PREFIX}${unitId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is number => typeof x === 'number') : [];
  } catch {
    return [];
  }
}

export function saveKnownWordIds(unitId: number, ids: number[]): void {
  try {
    localStorage.setItem(`${FLASH_KNOWN_PREFIX}${unitId}`, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}
