import { useState, useMemo, useCallback, useEffect } from 'react';
import { Layers, HelpCircle, BookOpen, CheckCircle2 } from 'lucide-react';
import navigateUnitsData from './data/navigateA1.json';
import type {
  QuizFlashMode,
  UnitModeProgress,
  VocabLang,
  VocabUnit,
} from './types/vocabGame';
import { getMessages } from './utils/i18n';
import {
  createDefaultModeProgress,
  loadAllStageProgress,
  loadSavedLang,
  progressKey,
  saveAllStageProgress,
  saveLang,
  TOTAL_STAGES,
  type AllStageProgress,
} from './utils/vocabGameUtils';
import { stopSpeech } from './utils/speech';
import { Header } from './components/layout/Header';
import { Card } from './components/ui/Card';
import { ProgressBar } from './components/ui/ProgressBar';
import { VocabFlashcards } from './components/vocab-games/VocabFlashcards';
import { VocabQuiz } from './components/vocab-games/VocabQuiz';

const UNITS = navigateUnitsData as VocabUnit[];

export function App() {
  const [lang, setLang] = useState<VocabLang>(loadSavedLang);
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [groupFilter, setGroupFilter] = useState<number>(-1);
  const [mode, setMode] = useState<QuizFlashMode | null>(null);
  const [stageProgress, setStageProgress] =
    useState<AllStageProgress>(loadAllStageProgress);

  const msg = useMemo(() => getMessages(lang), [lang]);

  useEffect(() => {
    document.title = msg.docTitle;
    document.documentElement.lang = lang;
  }, [lang, msg.docTitle]);

  const activeUnit = useMemo(
    () => UNITS.find(u => u.id === selectedUnitId) || null,
    [selectedUnitId]
  );

  const activeWords = useMemo(() => {
    if (!activeUnit) return [];
    if (groupFilter < 0) return activeUnit.words;
    return activeUnit.words.filter(w => w.groupIndex === groupFilter);
  }, [activeUnit, groupFilter]);

  const getModeProg = useCallback(
    (unitId: number, m: QuizFlashMode): UnitModeProgress => {
      return stageProgress[progressKey(unitId, m)] || createDefaultModeProgress();
    },
    [stageProgress]
  );

  const updateModeProg = useCallback(
    (
      unitId: number,
      m: QuizFlashMode,
      updater: (prev: UnitModeProgress) => UnitModeProgress
    ) => {
      setStageProgress(prev => {
        const key = progressKey(unitId, m);
        const current = prev[key] || createDefaultModeProgress();
        const nextProg = updater(current);
        const nextAll = { ...prev, [key]: nextProg };
        saveAllStageProgress(nextAll);
        return nextAll;
      });
    },
    []
  );

  const handleSelectStage = useCallback(
    (m: QuizFlashMode, stage: number) => {
      if (!activeUnit) return;
      updateModeProg(activeUnit.id, m, prev => ({
        ...prev,
        currentStage: Math.min(TOTAL_STAGES, Math.max(1, stage)),
      }));
    },
    [activeUnit, updateModeProg]
  );

  const handleCompleteStage = useCallback(
    (m: QuizFlashMode, stage: number) => {
      if (!activeUnit) return;
      updateModeProg(activeUnit.id, m, prev => {
        if (prev.completedStages.includes(stage)) return prev;
        return {
          ...prev,
          completedStages: [...prev.completedStages, stage].sort((a, b) => a - b),
        };
      });
    },
    [activeUnit, updateModeProg]
  );

  const handleMarkFlashKnown = useCallback(
    (stage: number, wordId: number) => {
      if (!activeUnit) return;
      updateModeProg(activeUnit.id, 'flash', prev => {
        const list = prev.stageKnownIds[stage] || [];
        if (list.includes(wordId)) return prev;
        return {
          ...prev,
          stageKnownIds: {
            ...prev.stageKnownIds,
            [stage]: [...list, wordId],
          },
        };
      });
    },
    [activeUnit, updateModeProg]
  );

  const handleUnmarkFlashKnown = useCallback(
    (stage: number, wordId: number) => {
      if (!activeUnit) return;
      updateModeProg(activeUnit.id, 'flash', prev => {
        const list = prev.stageKnownIds[stage] || [];
        if (!list.includes(wordId)) return prev;
        return {
          ...prev,
          completedStages: prev.completedStages.filter(s => s !== stage),
          stageKnownIds: {
            ...prev.stageKnownIds,
            [stage]: list.filter(id => id !== wordId),
          },
        };
      });
    },
    [activeUnit, updateModeProg]
  );

  const handleResetFlashStage = useCallback(
    (stage: number, wordIds: number[]) => {
      if (!activeUnit) return;
      const removeSet = new Set(wordIds);
      updateModeProg(activeUnit.id, 'flash', prev => {
        const list = prev.stageKnownIds[stage] || [];
        return {
          ...prev,
          completedStages: prev.completedStages.filter(s => s !== stage),
          stageKnownIds: {
            ...prev.stageKnownIds,
            [stage]: list.filter(id => !removeSet.has(id)),
          },
        };
      });
    },
    [activeUnit, updateModeProg]
  );

  const handleResetAllStages = useCallback(
    (m: QuizFlashMode) => {
      if (!activeUnit) return;
      updateModeProg(activeUnit.id, m, () => createDefaultModeProgress());
    },
    [activeUnit, updateModeProg]
  );

  const handleLangChange = (nextLang: VocabLang) => {
    setLang(nextLang);
    saveLang(nextLang);
  };

  const handleOpenUnit = (unitId: number, directMode: QuizFlashMode | null = null) => {
    stopSpeech();
    setSelectedUnitId(unitId);
    setGroupFilter(-1);
    setMode(directMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    stopSpeech();
    if (mode) {
      setMode(null);
    } else if (selectedUnitId !== null) {
      setSelectedUnitId(null);
      setGroupFilter(-1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headerTitle = activeUnit
    ? mode === 'flash'
      ? `${msg.unitHeader(activeUnit.id)} · ${msg.flashcardsLabel}`
      : mode === 'quiz'
      ? `${msg.unitHeader(activeUnit.id)} · ${msg.quizLabel}`
      : `${msg.unitHeader(activeUnit.id)} · ${activeUnit.title}`
    : undefined;

  const totalCompletedStagesAll = UNITS.reduce(
    (sum, u) =>
      sum +
      getModeProg(u.id, 'flash').completedStages.length +
      getModeProg(u.id, 'quiz').completedStages.length,
    0
  );
  const totalPossibleStagesAll = UNITS.length * TOTAL_STAGES * 2;

  const flashProg = activeUnit
    ? getModeProg(activeUnit.id, 'flash')
    : createDefaultModeProgress();
  const quizProg = activeUnit
    ? getModeProg(activeUnit.id, 'quiz')
    : createDefaultModeProgress();
  const activeFlashKnownSet = useMemo(
    () => new Set(flashProg.stageKnownIds[flashProg.currentStage] || []),
    [flashProg.currentStage, flashProg.stageKnownIds]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#032b35] text-slate-100">
      <Header
        lang={lang}
        onChangeLang={handleLangChange}
        onBack={selectedUnitId !== null ? handleBack : undefined}
        title={headerTitle}
        msg={msg}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
        {/* 1. Home: Units 1-10 */}
        {!activeUnit && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {msg.homeTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">{msg.homeSubtitle}</p>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#053742] border border-[#d4ff00]/20 text-xs font-extrabold text-[#d4ff00] shrink-0 self-start sm:self-auto">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>
                  {msg.totalUnitsDone(totalCompletedStagesAll, totalPossibleStagesAll)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {UNITS.map(unit => {
                const fDone = getModeProg(unit.id, 'flash').completedStages.length;
                const qDone = getModeProg(unit.id, 'quiz').completedStages.length;
                const overallPercent = Math.round(
                  ((fDone + qDone) / (TOTAL_STAGES * 2)) * 100
                );

                return (
                  <Card
                    key={unit.id}
                    className="bg-[#053742]/90 border-[#d4ff00]/20 hover:border-[#d4ff00]/45 transition-all flex flex-col justify-between gap-4"
                  >
                    <div
                      onClick={() => handleOpenUnit(unit.id, null)}
                      className="cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2.5 py-0.5 rounded-md border border-[#d4ff00]/20">
                          {msg.unitLabel(unit.id)}
                        </span>
                        <span className="text-xs font-bold text-slate-300 flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5 text-[#d4ff00]" />
                          {msg.wordsCount(unit.words.length)}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-lg font-extrabold text-white">{unit.title}</h2>
                        <p className="text-xs text-slate-400">
                          {msg.unitSubtitles[unit.id]}
                        </p>
                      </div>

                      {overallPercent > 0 && (
                        <ProgressBar
                          progress={overallPercent}
                          size="sm"
                          color={overallPercent === 100 ? 'emerald' : 'indigo'}
                        />
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-700/50">
                      <button
                        type="button"
                        onClick={() => handleOpenUnit(unit.id, 'flash')}
                        className="flex items-center justify-between gap-1.5 py-2.5 px-3 rounded-xl bg-[#032b35] hover:bg-[#074351] border border-[#d4ff00]/25 text-xs font-extrabold text-white transition-all cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-[#d4ff00]" />
                          {msg.flashcardsLabel}
                        </span>
                        <span className="text-[10px] font-mono text-[#d4ff00]">
                          {fDone}/{TOTAL_STAGES}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenUnit(unit.id, 'quiz')}
                        className="flex items-center justify-between gap-1.5 py-2.5 px-3 rounded-xl bg-[#d4ff00] hover:bg-[#c2eb00] text-xs font-black text-[#032b35] transition-all cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <HelpCircle className="w-4 h-4" />
                          {msg.quizLabel}
                        </span>
                        <span className="text-[10px] font-mono opacity-80">
                          {qDone}/{TOTAL_STAGES}
                        </span>
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Unit Overview: Group filter + Flashcards / Quiz */}
        {activeUnit && !mode && (
          <div className="max-w-xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="space-y-1">
              <span className="text-xs font-black text-[#d4ff00] font-mono">
                {msg.unitLabel(activeUnit.id)}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {activeUnit.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                {msg.unitSubtitles[activeUnit.id]} ·{' '}
                {msg.selectedWordsCount(activeWords.length)}
              </p>
            </div>

            {/* 10-stage info card */}
            <div className="bg-[#053742]/90 border border-[#d4ff00]/20 rounded-2xl p-4 space-y-1.5">
              <div className="text-xs font-black text-[#d4ff00]">
                {msg.stageCycleSummary}
              </div>
              <div className="text-xs text-slate-200">{msg.stagesEnToTr}</div>
              <div className="text-xs text-slate-200">{msg.stagesTrToEn}</div>
            </div>

            {/* Topic filter */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-300">{msg.filterByTopic}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setGroupFilter(-1)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                    groupFilter === -1
                      ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                      : 'bg-[#053742] text-slate-200 border-slate-700 hover:border-[#d4ff00]/50'
                  }`}
                >
                  {msg.allTopics(activeUnit.words.length)}
                </button>
                {activeUnit.groups.map((grp, i) => {
                  const count = activeUnit.words.filter(w => w.groupIndex === i).length;
                  return (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setGroupFilter(i)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        groupFilter === i
                          ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                          : 'bg-[#053742] text-slate-200 border-slate-700 hover:border-[#d4ff00]/50'
                      }`}
                    >
                      {grp} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2 Simple Modes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <button
                type="button"
                onClick={() => setMode('flash')}
                className="p-6 rounded-2xl bg-[#053742] hover:bg-[#074351] border-2 border-[#d4ff00]/30 hover:border-[#d4ff00] text-left transition-all cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">🃏</span>
                  <span className="text-xs font-black text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-full">
                    {flashProg.completedStages.length}/{TOTAL_STAGES}
                  </span>
                </div>
                <div className="text-xl font-black text-white">
                  {msg.flashcardsLabel}
                </div>
                <p className="text-xs text-slate-300">{msg.flashcardsDesc}</p>
              </button>

              <button
                type="button"
                onClick={() => setMode('quiz')}
                className="p-6 rounded-2xl bg-[#053742] hover:bg-[#074351] border-2 border-[#d4ff00]/30 hover:border-[#d4ff00] text-left transition-all cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">📝</span>
                  <span className="text-xs font-black text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-full">
                    {quizProg.completedStages.length}/{TOTAL_STAGES}
                  </span>
                </div>
                <div className="text-xl font-black text-white">{msg.quizLabel}</div>
                <p className="text-xs text-slate-300">{msg.quizDesc}</p>
              </button>
            </div>
          </div>
        )}

        {/* 3. Active Mode: Flashcards or Quiz */}
        {activeUnit && mode === 'flash' && (
          <VocabFlashcards
            key={`flash-${activeUnit.id}-${groupFilter}`}
            words={activeWords}
            unitTotalCount={activeUnit.words.length}
            unitKnownCount={activeFlashKnownSet.size}
            isFiltered={groupFilter >= 0}
            lang={lang}
            msg={msg}
            currentStage={flashProg.currentStage}
            completedStages={flashProg.completedStages}
            knownIds={activeFlashKnownSet}
            onSelectStage={stage => handleSelectStage('flash', stage)}
            onMarkKnown={handleMarkFlashKnown}
            onUnmarkKnown={handleUnmarkFlashKnown}
            onCompleteStage={stage => handleCompleteStage('flash', stage)}
            onResetStage={handleResetFlashStage}
            onResetAllStages={() => handleResetAllStages('flash')}
            onSwitchToAllWords={() => setGroupFilter(-1)}
            onSwitchToQuiz={() => setMode('quiz')}
            onBack={() => setMode(null)}
          />
        )}

        {activeUnit && mode === 'quiz' && (
          <VocabQuiz
            key={`quiz-${activeUnit.id}-${groupFilter}`}
            words={activeWords}
            allUnitWords={activeUnit.words}
            lang={lang}
            msg={msg}
            currentStage={quizProg.currentStage}
            completedStages={quizProg.completedStages}
            onSelectStage={stage => handleSelectStage('quiz', stage)}
            onCompleteStage={stage => handleCompleteStage('quiz', stage)}
            onResetAllStages={() => handleResetAllStages('quiz')}
            onBack={() => setMode(null)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
