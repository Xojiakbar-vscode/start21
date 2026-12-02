import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import type { AppMessages } from '../../utils/i18n';
import {
  getStageDirection,
  getTranslation,
  loadAutoSpeak,
  saveAutoSpeak,
  shuffleArray,
  speakVocabWord,
  TOTAL_STAGES,
} from '../../utils/vocabGameUtils';
import { speakEnglish, stopSpeech } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { StageBar } from './StageBar';

const PASS_PERCENT = 70;

type MistakeEntry = {
  word: VocabWord;
  chosenEn: string;
};

interface VocabQuizProps {
  words: VocabWord[];
  allUnitWords: VocabWord[];
  lang: VocabLang;
  msg: AppMessages;
  currentStage: number;
  completedStages: number[];
  onSelectStage: (stage: number) => void;
  onCompleteStage: (stage: number) => void;
  onResetAllStages: () => void;
  onBack: () => void;
}

export const VocabQuiz: React.FC<VocabQuizProps> = ({
  words,
  allUnitWords,
  lang,
  msg,
  currentStage,
  completedStages,
  onSelectStage,
  onCompleteStage,
  onResetAllStages,
  onBack,
}) => {
  const direction = getStageDirection(currentStage);
  const [limit, setLimit] = useState<number>(0); // 0 = all words
  const [deck, setDeck] = useState<VocabWord[]>(() => shuffleArray(words));
  const [idx, setIdx] = useState(0);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [done, setDone] = useState(false);
  const [isMistakeRun, setIsMistakeRun] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(loadAutoSpeak);
  const stageDoneReportedRef = useRef<number | null>(null);

  const startSession = useCallback(
    (sourceWords: VocabWord[], nextLimit: number, mistakeMode: boolean) => {
      stopSpeech();
      const shuffled = shuffleArray(sourceWords);
      const sliced = nextLimit > 0 ? shuffled.slice(0, nextLimit) : shuffled;
      setDeck(sliced);
      setIdx(0);
      setSelectedEn(null);
      setCorrectCount(0);
      setMistakes([]);
      setDone(false);
      setIsMistakeRun(mistakeMode);
      if (!mistakeMode) {
        stageDoneReportedRef.current = null;
      }
    },
    []
  );

  useEffect(() => {
    startSession(words, limit, false);
  }, [words, limit, currentStage, startSession]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const current = deck[idx];
  const isAnswered = selectedEn !== null;

  useEffect(() => {
    if (!autoSpeak || !current || done || isAnswered) return;
    if (direction === 'en-to-tr') {
      speakVocabWord(current.en, speakEnglish);
    }
  }, [autoSpeak, current, direction, done, isAnswered]);

  const totalQuestions = deck.length || 1;
  const finalPercent = Math.round((correctCount / totalQuestions) * 100);
  const passedStage = !isMistakeRun && finalPercent >= PASS_PERCENT;

  useEffect(() => {
    if (done && passedStage && stageDoneReportedRef.current !== currentStage) {
      stageDoneReportedRef.current = currentStage;
      onCompleteStage(currentStage);
    }
  }, [currentStage, done, onCompleteStage, passedStage]);

  const toggleAutoSpeak = () => {
    setAutoSpeak(prev => {
      const next = !prev;
      saveAutoSpeak(next);
      if (!next) stopSpeech();
      return next;
    });
  };

  // Memoize option word objects WITHOUT `lang` so switching UZ/RU never re-shuffles buttons
  const options = useMemo(() => {
    if (!current) return [];
    const pool = words.length >= 4 ? words : allUnitWords;
    const seenEn = new Set<string>([current.en]);
    const seenUz = new Set<string>([current.uz]);
    const seenRu = new Set<string>([current.ru]);
    const wrong: VocabWord[] = [];

    for (const candidate of shuffleArray(pool)) {
      if (
        seenEn.has(candidate.en) ||
        seenUz.has(candidate.uz) ||
        seenRu.has(candidate.ru)
      ) {
        continue;
      }
      seenEn.add(candidate.en);
      seenUz.add(candidate.uz);
      seenRu.add(candidate.ru);
      wrong.push(candidate);
      if (wrong.length === 3) break;
    }
    return shuffleArray([current, ...wrong]);
  }, [allUnitWords, current, words]);

  const handleSelect = useCallback(
    (opt: VocabWord) => {
      if (!current || isAnswered) return;
      setSelectedEn(opt.en);
      if (opt.en === current.en) {
        setCorrectCount(c => c + 1);
      } else {
        setMistakes(prev => [...prev, { word: current, chosenEn: opt.en }]);
      }
      if (direction === 'tr-to-en') {
        speakVocabWord(current.en, speakEnglish);
      }
    },
    [current, direction, isAnswered]
  );

  const handleNext = useCallback(() => {
    stopSpeech();
    if (idx + 1 < deck.length) {
      setIdx(i => i + 1);
      setSelectedEn(null);
    } else {
      setDone(true);
    }
  }, [deck.length, idx]);

  useEffect(() => {
    if (!current || done) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isAnswered) {
        const num = Number(e.key);
        if (num >= 1 && num <= options.length) {
          e.preventDefault();
          handleSelect(options[num - 1]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, done, handleNext, handleSelect, isAnswered, options]);

  const allTenDone =
    completedStages.length >= TOTAL_STAGES &&
    Array.from({ length: TOTAL_STAGES }, (_, i) => i + 1).every(s =>
      completedStages.includes(s)
    );

  if (done) {
    return (
      <div className="max-w-lg mx-auto space-y-5 animate-in zoom-in-95 duration-200">
        <StageBar
          currentStage={currentStage}
          completedStages={completedStages}
          onSelectStage={onSelectStage}
          msg={msg}
        />

        <Card className="text-center py-8 space-y-5 bg-[#053742]/95 border-[#d4ff00]/30">
          <div className="text-5xl">
            {allTenDone
              ? '🏆'
              : finalPercent >= PASS_PERCENT
              ? '🎯'
              : finalPercent >= 50
              ? '👍'
              : '💪'}
          </div>
          <div className="space-y-1.5">
            <h3 className="text-2xl font-black text-white">
              {allTenDone ? msg.allStagesDoneTitle : msg.quizDoneTitle}
            </h3>
            <p className="text-sm text-slate-300">
              {msg.quizDoneSummary(correctCount, deck.length)}
            </p>
            {!isMistakeRun && (
              <p
                className={`text-xs font-extrabold pt-1 ${
                  passedStage ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {passedStage ? msg.quizStagePassed : msg.quizStageNeed70}
              </p>
            )}
          </div>

          <div className="bg-[#032b35] border border-[#d4ff00]/20 rounded-2xl p-5">
            <span className="text-4xl font-black text-[#d4ff00]">{finalPercent}%</span>
          </div>

          <div className="flex flex-col gap-3">
            {passedStage && currentStage < TOTAL_STAGES ? (
              <Button
                variant="primary"
                fullWidth
                onClick={() => onSelectStage(currentStage + 1)}
              >
                {msg.nextStageBtn(currentStage + 1)}
              </Button>
            ) : allTenDone ? (
              <Button
                variant="primary"
                fullWidth
                onClick={onResetAllStages}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                {msg.restartFromOneBtn}
              </Button>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-3">
              {mistakes.length > 0 && (
                <Button
                  variant={!passedStage ? 'primary' : 'secondary'}
                  fullWidth
                  onClick={() =>
                    startSession(
                      mistakes.map(m => m.word),
                      0,
                      true
                    )
                  }
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                >
                  {msg.retryMistakesBtn(mistakes.length)}
                </Button>
              )}
              <Button
                variant={passedStage || mistakes.length > 0 ? 'outline' : 'primary'}
                fullWidth
                onClick={() => startSession(words, limit, false)}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                {msg.restartStageBtn}
              </Button>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
          >
            {msg.backToUnitBtn}
          </button>
        </Card>

        {mistakes.length > 0 && (
          <Card className="space-y-3 bg-[#053742]/80 border-rose-500/25">
            <h4 className="text-sm font-extrabold text-rose-300">
              {msg.mistakesHeading(mistakes.length)}
            </h4>
            <div className="space-y-2">
              {mistakes.map((m, i) => (
                <div
                  key={`${m.word.id}-${i}`}
                  className="flex items-center justify-between gap-3 bg-[#032b35] px-3.5 py-2.5 rounded-xl border border-slate-800"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-white">{m.word.en}</div>
                    <div className="text-xs text-slate-300">{getTranslation(m.word, lang)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakVocabWord(m.word.en, speakEnglish)}
                    className="p-2 rounded-lg bg-[#d4ff00]/15 text-[#d4ff00] hover:bg-[#d4ff00] hover:text-[#032b35] transition-all cursor-pointer shrink-0"
                    title={msg.listenTitle}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  if (!current) return null;

  const isCorrect = selectedEn === current.en;
  const countChoices = [
    ...(words.length > 10 ? [10] : []),
    ...(words.length > 20 ? [20] : []),
    0,
  ];

  return (
    <div className="max-w-lg mx-auto space-y-4 animate-in fade-in duration-200">
      <StageBar
        currentStage={currentStage}
        completedStages={completedStages}
        onSelectStage={onSelectStage}
        msg={msg}
      />

      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={toggleAutoSpeak}
          className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
            autoSpeak
              ? 'bg-[#d4ff00]/10 border-[#d4ff00]/30 text-[#d4ff00]'
              : 'bg-[#053742] border-slate-700 text-slate-400'
          }`}
        >
          {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          {autoSpeak ? msg.autoVoiceOn : msg.autoVoiceOff}
        </button>

        {countChoices.length > 1 && (
          <div className="inline-flex items-center gap-1 bg-[#053742] p-1 rounded-xl border border-slate-700/70">
            {countChoices.map(val => {
              const active = limit === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setLimit(val)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#d4ff00] text-[#032b35]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {val === 0 ? msg.allCountLabel(words.length) : msg.countOption(val)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-3 py-1 rounded-full border border-[#d4ff00]/20">
          {idx + 1} / {deck.length}
        </span>

        <span className="text-xs font-bold text-emerald-400">
          {msg.correctCountLabel(correctCount)}
        </span>
      </div>

      <ProgressBar progress={((idx + 1) / deck.length) * 100} size="sm" color="indigo" />

      {/* Question Card */}
      <Card className="text-center space-y-5 bg-[#053742]/90 border-[#d4ff00]/25">
        {direction === 'en-to-tr' ? (
          <div className="space-y-2 py-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-md border border-[#d4ff00]/20 inline-block">
              {msg.chooseTranslationPrompt} · {current.pos}
            </span>
            <div className="flex items-center justify-center gap-2 pt-1">
              <h3 className="text-2xl sm:text-3xl font-black text-white">{current.en}</h3>
              <button
                type="button"
                onClick={() => speakVocabWord(current.en, speakEnglish)}
                className="p-2 rounded-xl bg-[#d4ff00]/15 text-[#d4ff00] hover:bg-[#d4ff00] hover:text-[#032b35] transition-all cursor-pointer"
                title={msg.listenTitle}
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 py-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-md border border-[#d4ff00]/20 inline-block">
              {msg.chooseEnglishPrompt} · {current.pos}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white pt-1">
              {getTranslation(current, lang)}
            </h3>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {options.map((opt, optIdx) => {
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

            const optionText =
              direction === 'tr-to-en' ? opt.en : getTranslation(opt, lang);

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(opt)}
                className={`p-4 rounded-2xl border-2 font-bold text-base transition-all cursor-pointer flex items-center justify-center gap-2 ${style}`}
              >
                <span className="text-[11px] font-mono opacity-50">{optIdx + 1}.</span>
                <span>{optionText}</span>
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="space-y-3 pt-3 border-t border-slate-700/50 animate-in fade-in duration-150">
            <div className="space-y-1">
              <div
                className={`inline-flex items-center gap-2 text-sm font-extrabold ${
                  isCorrect ? 'text-emerald-400' : 'text-rose-300'
                }`}
              >
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> {msg.correctFeedback(current.en)}
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />{' '}
                    {msg.wrongFeedback(current.en, getTranslation(current, lang))}
                  </>
                )}
              </div>
              <p className="text-xs text-slate-300 italic">“{current.ex}”</p>
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={handleNext}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {idx + 1 === deck.length ? msg.seeResultBtn : msg.nextQuestionBtn}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};
