import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Clock } from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import { getTranslation, shuffleArray, speakVocabWord } from '../../utils/vocabGameUtils';
import { speakEnglish } from '../../utils/speech';
import { Card } from '../ui/Card';

interface VocabSpeedQuizProps {
  words: VocabWord[];
  allUnitWords: VocabWord[];
  lang: VocabLang;
  englishOnly: boolean;
  onScoreChange: (delta: number, isCorrect: boolean) => void;
  onFinish: (correctCount: number, totalCount: number) => void;
  onBack: () => void;
}

const QUESTION_SECONDS = 12;

export const VocabSpeedQuiz: React.FC<VocabSpeedQuizProps> = ({
  words,
  allUnitWords,
  lang,
  englishOnly,
  onScoreChange,
  onFinish,
  onBack,
}) => {
  const [deck, setDeck] = useState<VocabWord[]>(() => shuffleArray(words));
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [locked, setLocked] = useState(false);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setDeck(shuffleArray(words));
    setIdx(0);
    setCorrectCount(0);
    setTimeLeft(QUESTION_SECONDS);
    setLocked(false);
    setSelectedEn(null);
    setMsg('');
  }, [words]);

  const current = deck[idx];
  const qType: 'pic' | 'tr' = idx % 2 === 0 || englishOnly ? 'pic' : 'tr';

  const options = useMemo(() => {
    if (!current) return [];
    const pool = words.length >= 4 ? words : allUnitWords;
    const distractors = shuffleArray(pool.filter(w => w.en !== current.en)).slice(0, 3);
    return shuffleArray([current, ...distractors]);
  }, [current, words, allUnitWords]);

  useEffect(() => {
    if (!current || locked) return;
    const timer = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setLocked(true);
          onScoreChange(0, false);
          setMsg(`⏰ Vaqt tugadi! To‘g‘ri javob: ${current.en}`);
          window.setTimeout(() => {
            if (idx + 1 < deck.length) {
              setIdx(i => i + 1);
              setTimeLeft(QUESTION_SECONDS);
              setLocked(false);
              setSelectedEn(null);
              setMsg('');
            } else {
              onFinish(correctCount, deck.length);
            }
          }, 1300);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [current, locked, idx, deck.length, correctCount, onFinish, onScoreChange]);

  if (!current) return null;

  const handleAnswer = (opt: VocabWord) => {
    if (locked) return;
    setLocked(true);
    setSelectedEn(opt.en);
    const isOk = opt.en === current.en;
    const nextCorrect = isOk ? correctCount + 1 : correctCount;

    if (isOk) {
      setCorrectCount(nextCorrect);
      onScoreChange(10 + timeLeft, true);
      setMsg('🔥 To‘g‘ri!');
      speakVocabWord(current.en, speakEnglish);
    } else {
      onScoreChange(-3, false);
      setMsg(
        `❌ Javob: ${current.en}${englishOnly ? '' : ` — ${getTranslation(current, lang)}`}`
      );
    }

    window.setTimeout(() => {
      if (idx + 1 < deck.length) {
        setIdx(i => i + 1);
        setTimeLeft(QUESTION_SECONDS);
        setLocked(false);
        setSelectedEn(null);
        setMsg('');
      } else {
        onFinish(nextCorrect, deck.length);
      }
    }, 1150);
  };

  const timerPercent = Math.round((timeLeft / QUESTION_SECONDS) * 100);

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
          ⚡ {idx + 1} / {deck.length}
        </span>

        <span
          className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full ${
            timeLeft <= 4
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
          }`}
        >
          <Clock className="w-3.5 h-3.5" /> {timeLeft}s
        </span>
      </div>

      {/* Countdown bar */}
      <div className="h-3 w-full bg-[#053742] rounded-full overflow-hidden border border-slate-700/60">
        <div
          className={`h-full transition-all duration-1000 linear ${
            timeLeft <= 4 ? 'bg-rose-500' : 'bg-[#d4ff00]'
          }`}
          style={{ width: `${timerPercent}%` }}
        />
      </div>

      <Card className="text-center space-y-5 bg-[#053742]/90 border-[#d4ff00]/25">
        {qType === 'pic' ? (
          <>
            <div className="text-6xl">{current.emoji}</div>
            <h3 className="text-xl font-extrabold text-white">Bu qaysi so‘z?</h3>
          </>
        ) : (
          <>
            <p className="text-xs font-bold uppercase tracking-wider text-[#d4ff00]">
              Tarjimasini toping
            </p>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              “{current.en}” nimani anglatadi?
            </h3>
          </>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {options.map(opt => {
            const isCorrectOpt = opt.en === current.en;
            const isSelected = selectedEn === opt.en;

            let btnStyle =
              'bg-[#032b35] border-slate-700 hover:border-[#d4ff00]/60 text-white';
            if (locked) {
              if (isCorrectOpt) {
                btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200';
              } else if (isSelected) {
                btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-200';
              } else {
                btnStyle = 'bg-[#032b35]/60 border-slate-800 text-slate-400';
              }
            }

            return (
              <button
                key={opt.en}
                type="button"
                disabled={locked}
                onClick={() => handleAnswer(opt)}
                className={`p-4 rounded-2xl border-2 font-bold text-base transition-all cursor-pointer ${btnStyle}`}
              >
                {qType === 'pic' ? opt.en : getTranslation(opt, lang)}
              </button>
            );
          })}
        </div>

        <div className="min-h-[26px] text-sm font-extrabold text-[#d4ff00]">{msg}</div>
      </Card>
    </div>
  );
};
