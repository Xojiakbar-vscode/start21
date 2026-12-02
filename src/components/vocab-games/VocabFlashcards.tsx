import React, { useState, useEffect } from 'react';
import { Volume2, ChevronLeft, ChevronRight, RotateCw, Shuffle, RotateCcw } from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import { getTranslation, shuffleArray, speakVocabWord } from '../../utils/vocabGameUtils';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface VocabFlashcardsProps {
  words: VocabWord[];
  lang: VocabLang;
  onSwitchToQuiz: () => void;
  onBack: () => void;
}

export const VocabFlashcards: React.FC<VocabFlashcardsProps> = ({
  words,
  lang,
  onSwitchToQuiz,
  onBack,
}) => {
  const [deck, setDeck] = useState<VocabWord[]>(() => shuffleArray(words));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDeck(shuffleArray(words));
    setIdx(0);
    setFlipped(false);
    setDone(false);
  }, [words]);

  const current = deck[idx];
  const total = deck.length;

  useEffect(() => {
    if (!current || done) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped(f => !f);
      } else if (e.key === 'ArrowRight') {
        if (idx < total - 1) {
          setIdx(i => i + 1);
          setFlipped(false);
        }
      } else if (e.key === 'ArrowLeft') {
        if (idx > 0) {
          setIdx(i => i - 1);
          setFlipped(false);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [current, done, idx, total]);

  const handleRestart = () => {
    setDeck(shuffleArray(words));
    setIdx(0);
    setFlipped(false);
    setDone(false);
  };

  if (done) {
    return (
      <Card className="max-w-md mx-auto text-center py-8 space-y-5 bg-[#053742]/95 border-[#d4ff00]/30 animate-in zoom-in-95 duration-200">
        <div className="text-5xl">🎉</div>
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-white">Kartochkalar tugadi!</h3>
          <p className="text-sm text-slate-300">Barcha {total} ta so‘zni ko‘rib chiqdingiz.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button variant="secondary" fullWidth onClick={handleRestart} leftIcon={<RotateCcw className="w-4 h-4" />}>
            Qaytadan ko‘rish
          </Button>
          <Button variant="primary" fullWidth onClick={onSwitchToQuiz}>
            Endi Quiz ishlash →
          </Button>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
        >
          Bo‘limga qaytish
        </button>
      </Card>
    );
  }

  if (!current) return null;

  return (
    <div className="max-w-md mx-auto space-y-5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-3 py-1 rounded-full border border-[#d4ff00]/20">
          {idx + 1} / {total}
        </span>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-[#d4ff00] cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" /> Aralashtirish
        </button>
      </div>

      <ProgressBar progress={((idx + 1) / total) * 100} size="sm" color="emerald" />

      <div
        onClick={() => setFlipped(f => !f)}
        className={`min-h-[290px] rounded-3xl p-6 flex flex-col justify-between cursor-pointer select-none border-2 transition-all duration-300 shadow-2xl ${
          flipped
            ? 'bg-gradient-to-br from-[#0a5364] via-[#053742] to-[#032b35] border-[#d4ff00]'
            : 'bg-gradient-to-br from-[#053742] via-[#032b35] to-[#021e25] border-[#d4ff00]/30 hover:border-[#d4ff00]/60'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-[#d4ff00]/10 text-[#d4ff00] border border-[#d4ff00]/20">
            {flipped ? (lang === 'ru' ? '🇷🇺 РУССКИЙ' : '🇺🇿 O‘ZBEKCHA') : current.pos}
          </span>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              speakVocabWord(current.en, speakEnglish);
            }}
            className="w-10 h-10 rounded-xl bg-[#d4ff00]/15 hover:bg-[#d4ff00] text-[#d4ff00] hover:text-[#032b35] flex items-center justify-center transition-all cursor-pointer border border-[#d4ff00]/30"
            title="Eshitish"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center my-auto py-4 space-y-2.5">
          {!flipped ? (
            <>
              <div className="text-6xl leading-none">{current.emoji}</div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight pt-1">
                {current.en}
              </h2>
              <p className="text-sm text-slate-300 italic max-w-sm mx-auto">
                “{current.ex}”
              </p>
            </>
          ) : (
            <>
              <div className="text-4xl leading-none opacity-90">{current.emoji}</div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#d4ff00] tracking-tight pt-1">
                {getTranslation(current, lang)}
              </h2>
              <p className="text-xs text-slate-300 font-semibold">
                {current.en} • <span className="text-slate-400">{current.pos}</span>
              </p>
              <p className="text-xs text-slate-300 italic max-w-sm mx-auto pt-1">
                “{current.ex}”
              </p>
            </>
          )}
        </div>

        <div className="text-center pt-2 border-t border-slate-700/40">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <RotateCw className="w-3.5 h-3.5 text-[#d4ff00]" />
            {flipped ? 'Inglizchasiga qaytish uchun bosing' : 'Tarjimasini ko‘rish uchun bosing'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <Button
          variant="secondary"
          onClick={() => {
            if (idx > 0) {
              setIdx(idx - 1);
              setFlipped(false);
            }
          }}
          disabled={idx === 0}
          leftIcon={<ChevronLeft className="w-4 h-4" />}
        >
          Oldingi
        </Button>

        <Button
          variant="outline"
          onClick={() => speakVocabWord(current.en, speakEnglish)}
          leftIcon={<Volume2 className="w-4 h-4" />}
        >
          Eshitish
        </Button>

        <Button
          variant="primary"
          onClick={() => {
            if (idx < total - 1) {
              setIdx(idx + 1);
              setFlipped(false);
            } else {
              setDone(true);
            }
          }}
          rightIcon={<ChevronRight className="w-4 h-4" />}
        >
          {idx === total - 1 ? 'Tugatish' : 'Keyingi'}
        </Button>
      </div>
    </div>
  );
};
