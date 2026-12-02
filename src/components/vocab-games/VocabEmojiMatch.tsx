import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import { getTranslation, shuffleArray, speakVocabWord } from '../../utils/vocabGameUtils';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';

interface VocabEmojiMatchProps {
  words: VocabWord[];
  lang: VocabLang;
  englishOnly: boolean;
  onScoreChange: (delta: number, isCorrect: boolean) => void;
  onFinish: (totalWords: number) => void;
  onBack: () => void;
}

function buildRounds(words: VocabWord[]): VocabWord[][] {
  const pool = shuffleArray(words);
  const rounds: VocabWord[][] = [];
  while (pool.length > 0) {
    rounds.push(pool.splice(0, 6));
  }
  if (rounds.length > 1 && rounds[rounds.length - 1].length < 3) {
    const tail = rounds.pop();
    if (tail) rounds[rounds.length - 1].push(...tail);
  }
  return rounds;
}

export const VocabEmojiMatch: React.FC<VocabEmojiMatchProps> = ({
  words,
  lang,
  englishOnly,
  onScoreChange,
  onFinish,
  onBack,
}) => {
  const [rounds, setRounds] = useState<VocabWord[][]>(() => buildRounds(words));
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedKeys, setMatchedKeys] = useState<Set<string>>(new Set());
  const [badRightKey, setBadRightKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('');

  useEffect(() => {
    setRounds(buildRounds(words));
    setRoundIdx(0);
    setSelectedLeft(null);
    setMatchedKeys(new Set());
    setBadRightKey(null);
    setStatusMsg('');
  }, [words]);

  const currentSet = useMemo(() => rounds[roundIdx] ?? [], [rounds, roundIdx]);
  const leftItems = useMemo(() => shuffleArray(currentSet), [currentSet]);
  const rightItems = useMemo(() => shuffleArray(currentSet), [currentSet]);

  const handleRestart = () => {
    setRounds(buildRounds(words));
    setRoundIdx(0);
    setSelectedLeft(null);
    setMatchedKeys(new Set());
    setBadRightKey(null);
    setStatusMsg('');
  };

  const handlePickLeft = (wordKey: string) => {
    if (matchedKeys.has(wordKey)) return;
    setSelectedLeft(wordKey);
    setStatusMsg('');
  };

  const handlePickRight = (wordKey: string) => {
    if (matchedKeys.has(wordKey)) return;
    if (!selectedLeft) {
      setStatusMsg('👆 Avval chap tomondagi so‘zni tanlang!');
      return;
    }

    if (selectedLeft === wordKey) {
      const nextMatched = new Set(matchedKeys);
      nextMatched.add(wordKey);
      setMatchedKeys(nextMatched);
      setSelectedLeft(null);
      setStatusMsg('✅ Ajoyib! To‘g‘ri juftlik');
      onScoreChange(10, true);
      speakVocabWord(wordKey, speakEnglish);

      if (nextMatched.size === currentSet.length) {
        setTimeout(() => {
          if (roundIdx + 1 < rounds.length) {
            setRoundIdx(r => r + 1);
            setMatchedKeys(new Set());
            setSelectedLeft(null);
            setStatusMsg('');
          } else {
            onFinish(words.length);
          }
        }, 700);
      }
    } else {
      setBadRightKey(wordKey);
      onScoreChange(-2, false);
      setStatusMsg('❌ Mos kelmadi, qayta urinib ko‘ring!');
      setTimeout(() => setBadRightKey(null), 400);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Menyu
        </button>

        <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-3 py-1 rounded-full border border-[#d4ff00]/20">
          🎯 Raund {roundIdx + 1} / {rounds.length}
        </span>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleRestart}
          leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
        >
          Yangilash
        </Button>
      </div>

      <p className="text-xs text-slate-300 text-center">
        {englishOnly
          ? 'Chapdan rasmni (emoji), o‘ngdan mos inglizcha so‘zni bosing.'
          : `Chapdan inglizcha so‘zni, o‘ngdan uning ${lang === 'ru' ? 'ruscha' : 'o‘zbekcha'} tarjimasini tanlang.`}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2.5">
          {leftItems.map(item => {
            const isMatched = matchedKeys.has(item.en);
            const isSelected = selectedLeft === item.en;
            return (
              <button
                key={`L-${item.id}-${item.en}`}
                type="button"
                disabled={isMatched}
                onClick={() => handlePickLeft(item.en)}
                className={`p-3.5 rounded-2xl border-2 font-bold text-left transition-all flex items-center gap-3 cursor-pointer ${
                  isMatched
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 opacity-50 cursor-default'
                    : isSelected
                    ? 'bg-[#d4ff00]/20 border-[#d4ff00] text-white scale-[1.01] shadow-lg shadow-[#d4ff00]/10'
                    : 'bg-[#053742] border-slate-700/80 hover:border-[#d4ff00]/50 text-white'
                }`}
              >
                <span className={englishOnly ? 'text-3xl mx-auto' : 'text-2xl shrink-0'}>
                  {item.emoji}
                </span>
                {!englishOnly && <span className="text-base font-extrabold">{item.en}</span>}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5">
          {rightItems.map(item => {
            const isMatched = matchedKeys.has(item.en);
            const isBad = badRightKey === item.en;
            return (
              <button
                key={`R-${item.id}-${item.en}`}
                type="button"
                disabled={isMatched}
                onClick={() => handlePickRight(item.en)}
                className={`p-3.5 rounded-2xl border-2 font-bold text-center min-h-[58px] transition-all flex items-center justify-center cursor-pointer ${
                  isMatched
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 opacity-50 cursor-default'
                    : isBad
                    ? 'bg-rose-500/20 border-rose-500 text-rose-200 animate-pulse'
                    : 'bg-[#053742] border-slate-700/80 hover:border-[#d4ff00]/50 text-slate-100'
                }`}
              >
                <span className="text-sm sm:text-base">
                  {englishOnly ? item.en : getTranslation(item, lang)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-[28px] text-center text-sm font-extrabold text-[#d4ff00]">
        {statusMsg}
      </div>
    </div>
  );
};
