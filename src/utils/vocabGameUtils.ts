import type { VocabLang, VocabProfile, VocabWord } from '../types/vocabGame';

const PROFILE_KEY = 'lingo_vocab_profile_v1';

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function isEnglishLetter(ch: string): boolean {
  return /[a-zA-Zéè]/.test(ch);
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function normalizeSpeechText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ORDINAL_MAP: Record<string, string> = {
  first: '1st',
  second: '2nd',
  third: '3rd',
};

export function getAcceptedSpeechAnswers(word: VocabWord): string[] {
  const accepted = [normalizeSpeechText(word.en)];
  if (/number|ordinal/.test(word.pos)) {
    const digits = word.emoji.replace(/[^\dsthnrd]/g, '');
    if (digits) accepted.push(normalizeSpeechText(digits));
    if (word.emoji === '🔟') accepted.push('10');
    if (ORDINAL_MAP[word.en]) accepted.push(ORDINAL_MAP[word.en]);
  }
  if (word.en.includes(' / ')) {
    word.en.split(' / ').forEach(part => accepted.push(normalizeSpeechText(part)));
  }
  if (word.en.startsWith('the ')) {
    accepted.push(normalizeSpeechText(word.en.slice(4)));
  }
  return Array.from(new Set(accepted.filter(Boolean)));
}

export function getTranslation(word: VocabWord, lang: VocabLang): string {
  return lang === 'ru' ? word.ru : word.uz;
}

export function speakVocabWord(text: string, speakFn: (t: string) => void): void {
  speakFn(text.replace(/ \/ /g, ' or '));
}

export function loadVocabProfile(): VocabProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        name: typeof parsed.name === 'string' ? parsed.name : '',
        lang: parsed.lang === 'ru' ? 'ru' : 'uz',
        englishOnly: Boolean(parsed.englishOnly),
      };
    }
  } catch {
    // ignore storage errors
  }
  return { name: '', lang: 'uz', englishOnly: false };
}

export function saveVocabProfile(profile: VocabProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function formatVocabResultLine(params: {
  unitId: number;
  name: string;
  activity: string;
  groupLabel: string | null;
  score: number;
  ok: number;
  total: number;
}): string {
  const studentName = (params.name.trim() || 'Student').replace(/\|/g, '/');
  const actLabel = params.groupLabel ? `${params.activity} (${params.groupLabel})` : params.activity;
  const dateStr = new Date().toISOString().slice(0, 10);
  return `NAV-A1-U${params.unitId}|${studentName}|${actLabel}|${params.score}|${params.ok}/${params.total}|${dateStr}`;
}

export function saveUnitResultLine(unitId: number, line: string): void {
  try {
    const key = `nav_a1_mine_U${unitId}`;
    const existing: string[] = JSON.parse(localStorage.getItem(key) || '[]');
    existing.push(line);
    localStorage.setItem(key, JSON.stringify(existing.slice(-30)));
  } catch {
    // ignore storage errors
  }
}

export function loadUnitResultLines(unitId: number): string[] {
  try {
    const key = `nav_a1_mine_U${unitId}`;
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadBoardInput(unitId: number): string {
  try {
    return localStorage.getItem(`nav_a1_board_U${unitId}`) || '';
  } catch {
    return '';
  }
}

export function saveBoardInput(unitId: number, text: string): void {
  try {
    localStorage.setItem(`nav_a1_board_U${unitId}`, text);
  } catch {
    // ignore storage errors
  }
}
