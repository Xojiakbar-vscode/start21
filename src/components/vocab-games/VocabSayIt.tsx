import React, { useState, useEffect } from 'react';
import { ArrowLeft, Volume2, Mic, Check, SkipForward } from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import {
  getAcceptedSpeechAnswers,
  getTranslation,
  normalizeSpeechText,
  shuffleArray,
  speakVocabWord,
} from '../../utils/vocabGameUtils';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface VocabSayItProps {
  words: VocabWord[];
  lang: VocabLang;
  englishOnly: boolean;
  onScoreChange: (delta: number, isCorrect: boolean) => void;
  onFinish: (okCount: number, totalCount: number) => void;
  onBack: () => void;
}

type SpeechRecInstance = {
  lang: string;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
};

type SpeechRecConstructor = new () => SpeechRecInstance;

function getSpeechRecConstructor(): SpeechRecConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecConstructor;
    webkitSpeechRecognition?: SpeechRecConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export const VocabSayIt: React.FC<VocabSayItProps> = ({
  words,
  lang,
  englishOnly,
  onScoreChange,
  onFinish,
  onBack,
}) => {
  const [deck, setDeck] = useState<VocabWord[]>(() => shuffleArray(words));
  const [idx, setIdx] = useState(0);
  const [okCount, setOkCount] = useState(0);
  const [tries, setTries] = useState(0);
  const [showSelfCheck, setShowSelfCheck] = useState(() => !getSpeechRecConstructor());
  const [listening, setListening] = useState(false);
  const [msg, setMsg] = useState('');

  const hasSpeechRec = Boolean(getSpeechRecConstructor());

  useEffect(() => {
    setDeck(shuffleArray(words));
    setIdx(0);
    setOkCount(0);
  }, [words]);

  const current = deck[idx];

  useEffect(() => {
    if (!current) return;
    setTries(0);
    setMsg('');
    setListening(false);
    setShowSelfCheck(!hasSpeechRec);
    const t = window.setTimeout(() => {
      speakVocabWord(current.en, speakEnglish);
    }, 250);
    return () => window.clearTimeout(t);
  }, [current, hasSpeechRec]);

  if (!current) return null;

  const advance = (wasOk: boolean) => {
    const nextOk = wasOk ? okCount + 1 : okCount;
    if (wasOk) setOkCount(nextOk);
    if (idx + 1 < deck.length) {
      setIdx(i => i + 1);
    } else {
      onFinish(nextOk, deck.length);
    }
  };

  const handleSuccess = (pts: number, message: string) => {
    onScoreChange(pts, true);
    setMsg(message);
    window.setTimeout(() => advance(true), 950);
  };

  const handleRecord = () => {
    const SR = getSpeechRecConstructor();
    if (!SR) {
      setShowSelfCheck(true);
      setMsg('🎤 Mikrofon tekshiruvi bu brauzerda mavjud emas. Ovoz chiqarib ayting va ✔ tugmasini bosing.');
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'en-GB';
      rec.maxAlternatives = 5;
      setListening(true);
      setMsg(`🎤 Tinglanmoqda... ayting: ${current.en}`);

      rec.onresult = event => {
        setListening(false);
        const altList: string[] = [];
        const firstResult = event.results[0];
        for (let i = 0; i < firstResult.length; i++) {
          altList.push(normalizeSpeechText(firstResult[i].transcript));
        }
        const accepted = getAcceptedSpeechAnswers(current);
        const matched = altList.some(heard =>
          accepted.some(ans => ` ${heard} `.includes(` ${ans} `))
        );

        if (matched) {
          handleSuccess(10, `🎉 Zo‘r! ${current.en}`);
        } else {
          const nextTries = tries + 1;
          setTries(nextTries);
          onScoreChange(0, false);
          setMsg(`🙂 Eshitildi: “${altList[0] || '...'}”. Yana bir bor urinib ko‘ring!`);
          if (nextTries >= 2) {
            setShowSelfCheck(true);
          }
        }
      };

      rec.onerror = () => {
        setListening(false);
        setShowSelfCheck(true);
        setMsg('🎤 Mikrofondan foydalanib bo‘lmadi. Ovoz chiqarib ayting va ✔ tugmasini bosing.');
      };

      rec.start();
    } catch {
      setListening(false);
      setShowSelfCheck(true);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Menyu
        </button>

        <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-3 py-1 rounded-full border border-[#d4ff00]/20">
          🎤 {idx + 1} / {deck.length}
        </span>

        <span className="text-xs font-bold text-emerald-400">✓ {okCount}</span>
      </div>

      <ProgressBar progress={((idx + 1) / deck.length) * 100} size="sm" color="emerald" />

      <Card className="text-center space-y-5 bg-[#053742]/90 border-[#d4ff00]/25">
        <p className="text-xs text-slate-300">
          1. 🔊 Eshiting &nbsp;•&nbsp; 2. 🎤 So‘zni aniq talaffuz qiling
        </p>

        <div className="text-6xl">{current.emoji}</div>
        <h2 className="text-3xl sm:text-4xl font-black text-white">{current.en}</h2>
        <p className="text-base font-semibold text-[#d4ff00]">
          {englishOnly ? current.pos : getTranslation(current, lang)}
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Button
            variant="secondary"
            onClick={() => speakVocabWord(current.en, speakEnglish)}
            leftIcon={<Volume2 className="w-4 h-4" />}
          >
            Eshitish
          </Button>

          <Button
            variant="primary"
            onClick={handleRecord}
            disabled={listening}
            leftIcon={<Mic className={`w-4 h-4 ${listening ? 'animate-pulse' : ''}`} />}
          >
            {listening ? 'Tinglanmoqda...' : 'Talaffuz qilish'}
          </Button>
        </div>

        {showSelfCheck && (
          <div className="flex flex-wrap justify-center gap-3 pt-2 border-t border-slate-700/50">
            <Button
              variant="success"
              size="sm"
              onClick={() => handleSuccess(5, '👍 Barakalla! (o‘zini tekshirish)')}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Men aytdim
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => advance(false)}
              rightIcon={<SkipForward className="w-4 h-4" />}
            >
              O‘tkazib yuborish
            </Button>
          </div>
        )}

        <div className="min-h-[26px] text-sm font-bold text-[#d4ff00]">{msg}</div>
      </Card>
    </div>
  );
};
