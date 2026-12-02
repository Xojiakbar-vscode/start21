import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Lightbulb, Check, Volume2 } from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import {
  escapeRegex,
  getTranslation,
  isEnglishLetter,
  shuffleArray,
  speakVocabWord,
} from '../../utils/vocabGameUtils';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface VocabSpellingProps {
  words: VocabWord[];
  lang: VocabLang;
  englishOnly: boolean;
  onScoreChange: (delta: number, isCorrect: boolean) => void;
  onFinish: (correctCount: number, totalCount: number) => void;
  onBack: () => void;
}

type CellState = {
  char: string;
  fixed: boolean;
  isSpace: boolean;
  value: string;
};

function buildCells(word: string): CellState[] {
  const chars = [...word];
  const letterIndices = chars
    .map((ch, idx) => (isEnglishLetter(ch) ? idx : -1))
    .filter(idx => idx >= 0);

  const prefillCount = Math.max(1, Math.floor(letterIndices.length / 3));
  const prefilled = new Set(shuffleArray(letterIndices).slice(0, prefillCount));

  return chars.map((ch, idx) => {
    const letter = isEnglishLetter(ch);
    const fixed = !letter || prefilled.has(idx);
    return {
      char: ch,
      fixed,
      isSpace: ch === ' ',
      value: fixed ? ch : '',
    };
  });
}

export const VocabSpelling: React.FC<VocabSpellingProps> = ({
  words,
  lang,
  englishOnly,
  onScoreChange,
  onFinish,
  onBack,
}) => {
  const [deck, setDeck] = useState<VocabWord[]>(() => shuffleArray(words));
  const [idx, setIdx] = useState(0);
  const [cells, setCells] = useState<CellState[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [locked, setLocked] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    setDeck(shuffleArray(words));
    setIdx(0);
    setSolvedCount(0);
  }, [words]);

  const current = deck[idx];

  useEffect(() => {
    if (!current) return;
    setCells(buildCells(current.en));
    setHintsUsed(0);
    setFeedback(null);
    setLocked(false);
    inputRefs.current = [];
    setTimeout(() => {
      const firstEditable = inputRefs.current.find(el => el && !el.readOnly);
      firstEditable?.focus();
    }, 30);
  }, [current]);

  if (!current) return null;

  const focusNextEditable = (fromIndex: number) => {
    for (let i = fromIndex + 1; i < cells.length; i++) {
      if (!cells[i].fixed && inputRefs.current[i]) {
        inputRefs.current[i]?.focus();
        break;
      }
    }
  };

  const focusPrevEditable = (fromIndex: number) => {
    for (let i = fromIndex - 1; i >= 0; i--) {
      if (!cells[i].fixed && inputRefs.current[i]) {
        inputRefs.current[i]?.focus();
        break;
      }
    }
  };

  const handleCellChange = (cellIndex: number, raw: string) => {
    if (locked) return;
    const ch = raw.slice(-1);
    setCells(prev =>
      prev.map((c, i) => (i === cellIndex ? { ...c, value: ch } : c))
    );
    if (ch) {
      focusNextEditable(cellIndex);
    }
  };

  const handleKeyDown = (cellIndex: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCheck();
    } else if (e.key === 'Backspace' && !cells[cellIndex]?.value) {
      focusPrevEditable(cellIndex);
    }
  };

  const handleHint = () => {
    if (locked) return;
    const wrongOrEmpty = cells
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => !c.fixed && c.value.toLowerCase() !== c.char.toLowerCase());
    if (wrongOrEmpty.length === 0) return;

    const target = wrongOrEmpty[0];
    setCells(prev =>
      prev.map((c, i) =>
        i === target.i ? { ...c, value: c.char, fixed: true } : c
      )
    );
    setHintsUsed(h => h + 1);
    onScoreChange(-1, false);
  };

  const handleCheck = () => {
    if (locked) return;
    const typed = cells.map(c => c.value).join('');
    if (typed.toLowerCase() === current.en.toLowerCase()) {
      setLocked(true);
      const nextSolved = solvedCount + 1;
      setSolvedCount(nextSolved);
      const pts = Math.max(5, 15 - hintsUsed * 3);
      onScoreChange(pts, true);
      setFeedback({ ok: true, text: `🎉 To‘g‘ri! ${current.en}` });
      speakVocabWord(current.en, speakEnglish);

      setTimeout(() => {
        if (idx + 1 < deck.length) {
          setIdx(i => i + 1);
        } else {
          onFinish(nextSolved, deck.length);
        }
      }, 1000);
    } else {
      onScoreChange(0, false);
      setFeedback({ ok: false, text: '🤔 Biroz xato bor. Qayta urinib ko‘ring yoki 💡 yordam oling!' });
    }
  };

  const promptText = (() => {
    if (!englishOnly) {
      return `${getTranslation(current, lang)}  (${current.pos})`;
    }
    const blanked = current.ex.replace(new RegExp(escapeRegex(current.en), 'i'), '_____');
    return blanked !== current.ex ? blanked : current.pos;
  })();

  return (
    <div className="max-w-xl mx-auto space-y-5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Menyu
        </button>

        <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-3 py-1 rounded-full border border-[#d4ff00]/20">
          ✏️ {idx + 1} / {deck.length}
        </span>

        <button
          type="button"
          onClick={() => speakVocabWord(current.en, speakEnglish)}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#d4ff00] hover:underline cursor-pointer"
        >
          <Volume2 className="w-4 h-4" /> Eshitish
        </button>
      </div>

      <ProgressBar progress={((idx + 1) / deck.length) * 100} size="sm" color="indigo" />

      <Card className="text-center space-y-5 bg-[#053742]/90 border-[#d4ff00]/25">
        <div className="text-6xl">{current.emoji}</div>
        <p className="text-lg sm:text-xl font-bold text-white">{promptText}</p>

        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 py-2">
          {cells.map((cell, i) =>
            cell.isSpace ? (
              <div key={i} className="w-4" />
            ) : (
              <input
                key={i}
                ref={el => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                maxLength={1}
                value={cell.value}
                readOnly={cell.fixed}
                tabIndex={cell.fixed ? -1 : 0}
                autoCapitalize="off"
                autoComplete="off"
                spellCheck={false}
                onChange={e => handleCellChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className={`w-10 h-12 sm:w-11 sm:h-13 text-center text-xl font-black rounded-xl border-2 transition-all focus:outline-none ${
                  cell.fixed
                    ? 'bg-[#032b35] border-slate-600 text-[#d4ff00]'
                    : 'bg-[#074351] border-[#d4ff00]/40 text-white focus:border-[#d4ff00] focus:ring-2 focus:ring-[#d4ff00]/30'
                }`}
              />
            )
          )}
        </div>

        {feedback && (
          <div
            className={`text-sm font-extrabold py-2 px-4 rounded-xl ${
              feedback.ok
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Button
            variant="secondary"
            onClick={handleHint}
            disabled={locked}
            leftIcon={<Lightbulb className="w-4 h-4 text-amber-400" />}
          >
            Yordam (-1 ⭐)
          </Button>
          <Button
            variant="primary"
            onClick={handleCheck}
            disabled={locked}
            leftIcon={<Check className="w-4 h-4" />}
          >
            Tekshirish
          </Button>
        </div>
      </Card>
    </div>
  );
};
