import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCw,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Eye,
  RefreshCw,
  Undo2,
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

type UndoSnapshot = {
  roundQueue: VocabWord[];
  retryQueue: VocabWord[];
  currentIdx: number;
  passNumber: number;
  knownWordId: number | null;
};

interface VocabFlashcardsProps {
  words: VocabWord[];
  unitTotalCount: number;
  unitKnownCount: number;
  isFiltered: boolean;
  lang: VocabLang;
  msg: AppMessages;
  currentStage: number;
  completedStages: number[];
  knownIds: Set<number>;
  onSelectStage: (stage: number) => void;
  onMarkKnown: (stage: number, wordId: number) => void;
  onUnmarkKnown: (stage: number, wordId: number) => void;
  onCompleteStage: (stage: number) => void;
  onResetStage: (stage: number, wordIds: number[]) => void;
  onResetAllStages: () => void;
  onSwitchToAllWords: () => void;
  onSwitchToQuiz: () => void;
  onBack: () => void;
}

export const VocabFlashcards: React.FC<VocabFlashcardsProps> = ({
  words,
  unitTotalCount,
  unitKnownCount,
  isFiltered,
  lang,
  msg,
  currentStage,
  completedStages,
  knownIds,
  onSelectStage,
  onMarkKnown,
  onUnmarkKnown,
  onCompleteStage,
  onResetStage,
  onResetAllStages,
  onSwitchToAllWords,
  onSwitchToQuiz,
  onBack,
}) => {
  const direction = getStageDirection(currentStage);
  const wordIdsKey = useMemo(() => words.map(w => w.id).join(','), [words]);

  const [roundQueue, setRoundQueue] = useState<VocabWord[]>(() =>
    shuffleArray(words.filter(w => !knownIds.has(w.id)))
  );
  const [retryQueue, setRetryQueue] = useState<VocabWord[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [passNumber, setPassNumber] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(loadAutoSpeak);
  const [roundNotice, setRoundNotice] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);
  const completedReportedRef = useRef<number | null>(null);

  useEffect(() => {
    const remaining = words.filter(w => !knownIds.has(w.id));
    setRoundQueue(shuffleArray(remaining));
    setRetryQueue([]);
    setCurrentIdx(0);
    setPassNumber(1);
    setFlipped(false);
    setRoundNotice(null);
    setUndoSnapshot(null);
    completedReportedRef.current = null;
    stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStage, wordIdsKey]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const totalCount = words.length;
  const knownCount = useMemo(
    () => words.filter(w => knownIds.has(w.id)).length,
    [words, knownIds]
  );
  const remainingCount = totalCount - knownCount;
  const isSelectionDone = totalCount > 0 && remainingCount === 0;
  const isFullUnitStageDone = unitKnownCount >= unitTotalCount;
  const current = roundQueue[currentIdx];

  // Only mark stage complete in StageBar when all words in the full unit are known
  useEffect(() => {
    if (isFullUnitStageDone && completedReportedRef.current !== currentStage) {
      completedReportedRef.current = currentStage;
      onCompleteStage(currentStage);
    }
  }, [currentStage, isFullUnitStageDone, onCompleteStage]);

  useEffect(() => {
    if (!autoSpeak || !current || isSelectionDone) return;
    const isEnglishVisible = direction === 'en-to-tr' ? !flipped : flipped;
    if (isEnglishVisible) {
      speakVocabWord(current.en, speakEnglish);
    }
  }, [autoSpeak, current, direction, flipped, isSelectionDone]);

  const toggleAutoSpeak = () => {
    setAutoSpeak(prev => {
      const next = !prev;
      saveAutoSpeak(next);
      if (!next) stopSpeech();
      return next;
    });
  };

  const advanceCard = useCallback(
    (markedAsKnown: boolean) => {
      if (!current) return;
      stopSpeech();

      setUndoSnapshot({
        roundQueue,
        retryQueue,
        currentIdx,
        passNumber,
        knownWordId: markedAsKnown ? current.id : null,
      });

      if (markedAsKnown) {
        onMarkKnown(currentStage, current.id);
      }

      const nextRetry = markedAsKnown ? retryQueue : [...retryQueue, current];

      if (currentIdx + 1 < roundQueue.length) {
        setRetryQueue(nextRetry);
        setCurrentIdx(i => i + 1);
        setFlipped(false);
      } else if (nextRetry.length > 0) {
        const nextPass = passNumber + 1;
        setRoundQueue(shuffleArray(nextRetry));
        setRetryQueue([]);
        setCurrentIdx(0);
        setPassNumber(nextPass);
        setFlipped(false);
        setRoundNotice(msg.roundNotice(nextPass, nextRetry.length));
      } else {
        setRoundQueue([]);
        setRetryQueue([]);
        setCurrentIdx(0);
        setFlipped(false);
      }
    },
    [
      current,
      currentIdx,
      currentStage,
      msg,
      onMarkKnown,
      passNumber,
      retryQueue,
      roundQueue,
    ]
  );

  const handleUndo = useCallback(() => {
    if (!undoSnapshot) return;
    stopSpeech();
    if (undoSnapshot.knownWordId !== null) {
      onUnmarkKnown(currentStage, undoSnapshot.knownWordId);
    }
    setRoundQueue(undoSnapshot.roundQueue);
    setRetryQueue(undoSnapshot.retryQueue);
    setCurrentIdx(undoSnapshot.currentIdx);
    setPassNumber(undoSnapshot.passNumber);
    setFlipped(false);
    setRoundNotice(null);
    setUndoSnapshot(null);
  }, [currentStage, onUnmarkKnown, undoSnapshot]);

  useEffect(() => {
    if (!roundNotice) return;
    const t = window.setTimeout(() => setRoundNotice(null), 3000);
    return () => window.clearTimeout(t);
  }, [roundNotice]);

  useEffect(() => {
    if (!current || isSelectionDone) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped(f => !f);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        advanceCard(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        advanceCard(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceCard, current, isSelectionDone]);

  const handleResetCurrentStage = () => {
    stopSpeech();
    onResetStage(
      currentStage,
      words.map(w => w.id)
    );
    setRoundQueue(shuffleArray(words));
    setRetryQueue([]);
    setCurrentIdx(0);
    setPassNumber(1);
    setFlipped(false);
    setRoundNotice(null);
    setUndoSnapshot(null);
    completedReportedRef.current = null;
  };

  const allTenDone =
    completedStages.length >= TOTAL_STAGES &&
    Array.from({ length: TOTAL_STAGES }, (_, i) => i + 1).every(s =>
      completedStages.includes(s)
    );

  if (isSelectionDone) {
    const partialFilterDone = isFiltered && !isFullUnitStageDone;

    return (
      <div className="max-w-lg mx-auto space-y-5 animate-in fade-in duration-200">
        <StageBar
          currentStage={currentStage}
          completedStages={completedStages}
          onSelectStage={onSelectStage}
          msg={msg}
        />

        <Card className="text-center py-8 space-y-6 bg-[#053742]/95 border-[#d4ff00]/30 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-2xl bg-[#d4ff00]/15 border border-[#d4ff00]/30 flex items-center justify-center mx-auto text-4xl">
            {allTenDone ? '🏆' : '🎯'}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-2xl font-black text-white">
              {partialFilterDone
                ? msg.topicDoneTitle
                : allTenDone
                ? msg.allStagesDoneTitle
                : msg.stageDoneTitle(currentStage)}
            </h3>
            <p className="text-sm text-slate-300">
              {partialFilterDone
                ? msg.topicDoneText(totalCount)
                : allTenDone
                ? msg.allStagesDoneText(totalCount)
                : msg.stageDoneText(totalCount)}
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-1">
            {partialFilterDone ? (
              <Button variant="primary" fullWidth onClick={onSwitchToAllWords}>
                {msg.backToAllWordsBtn}
              </Button>
            ) : currentStage < TOTAL_STAGES ? (
              <Button
                variant="primary"
                fullWidth
                onClick={() => onSelectStage(currentStage + 1)}
              >
                {msg.nextStageBtn(currentStage + 1)}
              </Button>
            ) : (
              <Button
                variant="primary"
                fullWidth
                onClick={onResetAllStages}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                {msg.restartFromOneBtn}
              </Button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                variant="secondary"
                fullWidth
                onClick={handleResetCurrentStage}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                {msg.restartStageBtn}
              </Button>
              <Button variant="outline" fullWidth onClick={onSwitchToQuiz}>
                {msg.goToQuizBtn}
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
      </div>
    );
  }

  if (!current) return null;

  const masteryPercent = totalCount > 0 ? Math.round((knownCount / totalCount) * 100) : 0;
  const frontIsEnglish = direction === 'en-to-tr';
  const showEnglishNow = frontIsEnglish ? !flipped : flipped;

  return (
    <div className="max-w-lg mx-auto space-y-4 animate-in fade-in duration-200">
      <StageBar
        currentStage={currentStage}
        completedStages={completedStages}
        onSelectStage={onSelectStage}
        msg={msg}
      />

      {/* Mastery stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2.5 py-1 rounded-full border border-[#d4ff00]/20">
            {msg.passLabel(passNumber, currentIdx + 1, roundQueue.length)}
          </span>

          <div className="flex items-center gap-3 text-xs font-extrabold">
            <span className="text-emerald-400">
              {msg.knownProgress(knownCount, totalCount)}
            </span>
            <span className="text-amber-400">{msg.remainingLabel(remainingCount)}</span>
          </div>
        </div>

        <ProgressBar progress={masteryPercent} size="sm" color="emerald" />

        <div className="flex items-center justify-between pt-0.5 gap-2 flex-wrap">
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

          <div className="flex items-center gap-3">
            {undoSnapshot && (
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-white cursor-pointer"
              >
                <Undo2 className="w-3 h-3" /> {msg.undoBtn}
              </button>
            )}

            {knownCount > 0 && (
              <button
                type="button"
                onClick={handleResetCurrentStage}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> {msg.resetStage}
              </button>
            )}
          </div>
        </div>
      </div>

      {roundNotice && (
        <div className="text-center text-xs font-extrabold text-[#032b35] bg-[#d4ff00] px-4 py-2 rounded-xl shadow-md animate-in fade-in duration-200">
          🔄 {roundNotice}
        </div>
      )}

      {/* Main Flashcard */}
      <div
        onClick={() => setFlipped(f => !f)}
        className={`w-full min-h-[280px] cursor-pointer select-none rounded-3xl p-6 flex flex-col justify-between shadow-2xl border-2 transition-all duration-300 ${
          flipped
            ? 'bg-gradient-to-br from-[#074351] via-[#053742] to-[#032b35] border-[#d4ff00]'
            : 'bg-gradient-to-br from-[#053742] via-[#032b35] to-[#021e25] border-[#d4ff00]/30 hover:border-[#d4ff00]/60'
        }`}
      >
        <div className="flex items-center justify-between w-full">
          {showEnglishNow ? (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-md border border-[#d4ff00]/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> {msg.englishSide} · {current.pos}
            </span>
          ) : (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20 flex items-center gap-1">
              <Eye className="w-3 h-3" /> {msg.translationSide} · {current.pos}
            </span>
          )}

          {showEnglishNow ? (
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                speakVocabWord(current.en, speakEnglish);
              }}
              className="w-10 h-10 rounded-xl bg-[#d4ff00]/15 hover:bg-[#d4ff00] text-[#d4ff00] hover:text-[#032b35] flex items-center justify-center transition-all cursor-pointer border border-[#d4ff00]/30 shadow-md"
              title={msg.listenTitle}
            >
              <Volume2 className="w-5 h-5" />
            </button>
          ) : (
            <span className="w-10 h-10" />
          )}
        </div>

        <div className="text-center space-y-2.5 py-4 my-auto">
          {showEnglishNow ? (
            <>
              <div className="text-5xl leading-none">{current.emoji}</div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-wide pt-1">
                {current.en}
              </h2>
              {flipped && (
                <p className="text-sm font-bold text-[#d4ff00]">
                  {getTranslation(current, lang)}
                </p>
              )}
              <p className="text-sm text-slate-300 italic max-w-sm mx-auto">
                “{current.ex}”
              </p>
            </>
          ) : (
            <>
              <div className="text-4xl leading-none opacity-90">{current.emoji}</div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#d4ff00] tracking-wide animate-in zoom-in-95 duration-150">
                {getTranslation(current, lang)}
              </h2>
              {flipped && (
                <>
                  <p className="text-xs text-slate-300 font-semibold">
                    {current.en} • <span className="text-slate-400">{current.pos}</span>
                  </p>
                  <p className="text-xs text-slate-300 italic max-w-sm mx-auto">
                    “{current.ex}”
                  </p>
                </>
              )}
            </>
          )}
        </div>

        <div className="text-center w-full pt-2 border-t border-slate-700/50">
          <span className="text-xs font-bold text-slate-300 inline-flex items-center gap-1.5 bg-[#032b35]/90 px-3.5 py-1.5 rounded-full border border-[#d4ff00]/30">
            <RotateCw className="w-3.5 h-3.5 text-[#d4ff00]" />
            {showEnglishNow ? msg.tapToSeeTranslation : msg.tapToSeeEnglish}
          </span>
        </div>
      </div>

      {/* Repeat vs Know Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button
          variant="secondary"
          size="lg"
          onClick={() => advanceCard(false)}
          leftIcon={<RotateCcw className="w-4 h-4 text-amber-400" />}
          className="border-amber-500/30 text-amber-300 hover:bg-amber-500/10 font-bold"
        >
          {msg.repeatBtn}
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={() => advanceCard(true)}
          leftIcon={<CheckCircle2 className="w-4 h-4" />}
          className="bg-emerald-500 hover:bg-emerald-400 text-[#032b35] border-emerald-400 font-extrabold"
        >
          {msg.knowBtn}
        </Button>
      </div>
    </div>
  );
};
