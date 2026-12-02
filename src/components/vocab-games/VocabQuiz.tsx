import React, { useState, useEffect, useMemo } from 'react';
import { Volume2, RotateCcw, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import { getTranslation, shuffleArray, speakVocabWord } from '../../utils/vocabGameUtils';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface VocabQuizProps {
  words: VocabWord[];
  allUnitWords: VocabWord[];
  lang: VocabLang;
  onBack: () => void;
}

export const VocabQuiz: React.FC<VocabQuizProps> = ({
  words,
  allUnitWords,
  lang,
  onBack,
}) => {
  const [deck, setDeck] = useState<VocabWord[]>(() => shuffleArray(words));
  const [idx, setIdx] = useState(0);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDeck(shuffleArray(words));
    setIdx(0);
    setSelectedEn(null);
    setCorrectCount(0);
    setDone(false);
  }, [words]);

  const current = deck[idx];
  const isPictureQuestion = idx % 2 === 0;

  const options = useMemo(() => {
    if (!current) return [];
    const pool = words.length >= 4 ? words : allUnitWords;
    const wrong = shuffleArray(pool.filter(w => w.en !== current.en)).slice(0, 3);
    return shuffleArray([current, ...wrong]);
  }, [current, words, allUnitWords]);

  const handleRestart = () => {
    setDeck(shuffleArray(words));
    setIdx(0);
    setSelectedEn(null);
    setCorrectCount(0);
    setDone(false);
  };

  if (done) {
    const percent = Math.round((correctCount / deck.length) * 100);
    return (
      <Card className="max-w-md mx-auto text-center py-8 space-y-5 bg-[#053742]/95 border-[#d4ff00]/30 animate-in zoom-in-95 duration-200">
        <div className="text-5xl">{percent >= 80 ? '🏆' : percent >= 50 ? '👍' : '💪'}</div>
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-white">Quiz yakunlandi!</h3>
          <p className="text-sm text-slate-300">
            {deck.length} ta savoldan <strong className="text-[#d4ff00]">{correctCount}</strong> tasiga to‘g‘ri javob berdingiz
          </p>
        </div>

        <div className="bg-[#032b35] border border-[#d4ff00]/20 rounded-2xl p-5">
          <span className="text-4xl font-black text-[#d4ff00]">{percent}%</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="primary" fullWidth onClick={handleRestart} leftIcon={<RotateCcw className="w-4 h-4" />}>
            Qayta ishlash
          </Button>
          <Button variant="secondary" fullWidth onClick={onBack}>
            Bo‘limga qaytish
          </Button>
        </div>
      </Card>
    );
  }

  if (!current) return null;

  const isAnswered = selectedEn !== null;
  const isCorrect = selectedEn === current.en;

  const handleSelect = (opt: VocabWord) => {
    if (isAnswered) return;
    setSelectedEn(opt.en);
    if (opt.en === current.en) {
      setCorrectCount(c => c + 1);
      speakVocabWord(current.en, speakEnglish);
    }
  };

  const handleNext = () => {
    if (idx + 1 < deck.length) {
      setIdx(i => i + 1);
      setSelectedEn(null);
    } else {
      setDone(true);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-3 py-1 rounded-full border border-[#d4ff00]/20">
          {idx + 1} / {deck.length}
        </span>

        <span className="text-xs font-bold text-emerald-400">
          To‘g‘ri: {correctCount}
        </span>
      </div>

      <ProgressBar progress={((idx + 1) / deck.length) * 100} size="sm" color="indigo" />

      <Card className="text-center space-y-5 bg-[#053742]/90 border-[#d4ff00]/25">
        {isPictureQuestion ? (
          <>
            <div className="text-6xl">{current.emoji}</div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-white">Bu rasm qaysi so‘z?</h3>
              <p className="text-xs text-slate-300">
                ({getTranslation(current, lang)})
              </p>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#d4ff00]">
              Tarjimasini tanlang
            </p>
            <div className="flex items-center justify-center gap-2">
              <h3 className="text-2xl sm:text-3xl font-black text-white">{current.en}</h3>
              <button
                type="button"
                onClick={() => speakVocabWord(current.en, speakEnglish)}
                className="p-2 rounded-xl bg-[#d4ff00]/15 text-[#d4ff00] hover:bg-[#d4ff00] hover:text-[#032b35] transition-all cursor-pointer"
                title="Eshitish"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {options.map(opt => {
            const isRightOption = opt.en === current.en;
            const isChosen = selectedEn === opt.en;

            let style = 'bg-[#032b35] border-slate-700 hover:border-[#d4ff00]/60 text-white';
            if (isAnswered) {
              if (isRightOption) {
                style = 'bg-emerald-500/20 border-emerald-400 text-emerald-200';
              } else if (isChosen) {
                style = 'bg-rose-500/20 border-rose-500 text-rose-200';
              } else {
                style = 'bg-[#032b35]/50 border-slate-800 text-slate-400';
              }
            }

            return (
              <button
                key={opt.en}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(opt)}
                className={`p-4 rounded-2xl border-2 font-bold text-base transition-all cursor-pointer ${style}`}
              >
                {isPictureQuestion ? opt.en : getTranslation(opt, lang)}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="space-y-3 pt-2 border-t border-slate-700/50 animate-in fade-in duration-150">
            <div
              className={`inline-flex items-center gap-2 text-sm font-extrabold ${
                isCorrect ? 'text-emerald-400' : 'text-rose-300'
              }`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> To‘g‘ri! {current.en}
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" /> To‘g‘ri javob: {current.en} — {getTranslation(current, lang)}
                </>
              )}
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={handleNext}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {idx + 1 === deck.length ? 'Natijani ko‘rish' : 'Keyingi savol'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};
