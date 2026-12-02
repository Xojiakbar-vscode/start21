import type {
  QuizFlashMode,
  StudyDirection,
  UnitModeProgress,
  VocabLang,
  VocabWord,
} from '../types/vocabGame';

export const TOTAL_STAGES = 10;

const LANG_KEY = 'lingo_lang_v1';
const AUTO_SPEAK_KEY = 'lingo_autospeak_v1';
const PROGRESS_KEY = 'lingo_unit_stages_v1';
const LAST_UNIT_KEY = 'lingo_last_unit_v1';

export function loadLastUnitId(): number {
  try {
    const num = Number(localStorage.getItem(LAST_UNIT_KEY));
    return num >= 1 && num <= 10 ? num : 1;
  } catch {
    return 1;
  }
}

export function saveLastUnitId(unitId: number): void {
  try {
    localStorage.setItem(LAST_UNIT_KEY, String(unitId));
  } catch {
    // ignore storage errors
  }
}

export function getStageDirection(stage: number): StudyDirection {
  return stage <= 5 ? 'en-to-tr' : 'tr-to-en';
}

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

export function createDefaultModeProgress(): UnitModeProgress {
  return {
    currentStage: 1,
    completedStages: [],
    stageKnownIds: {},
  };
}

export type AllStageProgress = Record<string, UnitModeProgress>;

export function progressKey(unitId: number, mode: QuizFlashMode): string {
  return `u${unitId}_${mode}`;
}

export function loadAllStageProgress(): AllStageProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as AllStageProgress) : {};
  } catch {
    return {};
  }
}

export function saveAllStageProgress(data: AllStageProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}
