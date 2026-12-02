import { useState, useMemo, useCallback, useEffect } from 'react';
import { Layers, HelpCircle, BookOpen, CheckCircle2, Flame } from 'lucide-react';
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
  loadLastUnitId,
  loadSavedLang,
  progressKey,
  saveAllStageProgress,
  saveLang,
  saveLastUnitId,
  TOTAL_STAGES,
  type AllStageProgress,
} from './utils/vocabGameUtils';
import { stopSpeech } from './utils/speech';
import { Header } from './components/layout/Header';
import { BottomNavigation, type AppTab } from './components/layout/BottomNavigation';
import { Card } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { ProgressBar } from './components/ui/ProgressBar';
import { VocabFlashcards } from './components/vocab-games/VocabFlashcards';
import { VocabQuiz } from './components/vocab-games/VocabQuiz';

const UNITS = navigateUnitsData as VocabUnit[];

export function App() {
  const [lang, setLang] = useState<VocabLang>(loadSavedLang);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedUnitId, setSelectedUnitId] = useState<number>(loadLastUnitId);
  const [groupFilter, setGroupFilter] = useState<number>(-1);
  const [stageProgress, setStageProgress] =
    useState<AllStageProgress>(loadAllStageProgress);

  const msg = useMemo(() => getMessages(lang), [lang]);

  useEffect(() => {
    document.title = msg.docTitle;
    document.documentElement.lang = lang;
  }, [lang, msg.docTitle]);

  const activeUnit = useMemo(
    () => UNITS.find(u => u.id === selectedUnitId) || UNITS[0],
    [selectedUnitId]
  );

  const activeWords = useMemo(() => {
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
      updateModeProg(activeUnit.id, m, prev => ({
        ...prev,
        currentStage: Math.min(TOTAL_STAGES, Math.max(1, stage)),
      }));
    },
    [activeUnit.id, updateModeProg]
  );

  const handleCompleteStage = useCallback(
    (m: QuizFlashMode, stage: number) => {
      updateModeProg(activeUnit.id, m, prev => {
        if (prev.completedStages.includes(stage)) return prev;
        return {
          ...prev,
          completedStages: [...prev.completedStages, stage].sort((a, b) => a - b),
        };
      });
    },
    [activeUnit.id, updateModeProg]
  );

  const handleMarkFlashKnown = useCallback(
    (stage: number, wordId: number) => {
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
    [activeUnit.id, updateModeProg]
  );

  const handleUnmarkFlashKnown = useCallback(
    (stage: number, wordId: number) => {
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
    [activeUnit.id, updateModeProg]
  );

  const handleResetFlashStage = useCallback(
    (stage: number, wordIds: number[]) => {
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
    [activeUnit.id, updateModeProg]
  );

  const handleResetAllStages = useCallback(
    (m: QuizFlashMode) => {
      updateModeProg(activeUnit.id, m, () => createDefaultModeProgress());
    },
    [activeUnit.id, updateModeProg]
  );

  const handleLangChange = (nextLang: VocabLang) => {
    setLang(nextLang);
    saveLang(nextLang);
  };

  const handleSelectUnit = (unitId: number, targetTab?: AppTab) => {
    stopSpeech();
    setSelectedUnitId(unitId);
    saveLastUnitId(unitId);
    setGroupFilter(-1);
    if (targetTab) {
      setActiveTab(targetTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: AppTab) => {
    stopSpeech();
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headerTitle =
    activeTab === 'flash'
      ? `${msg.unitHeader(activeUnit.id)} · ${msg.flashcardsLabel}`
      : activeTab === 'quiz'
      ? `${msg.unitHeader(activeUnit.id)} · ${msg.quizLabel}`
      : undefined;

  const totalCompletedStagesAll = UNITS.reduce(
    (sum, u) =>
      sum +
      getModeProg(u.id, 'flash').completedStages.length +
      getModeProg(u.id, 'quiz').completedStages.length,
    0
  );
  const totalPossibleStagesAll = UNITS.length * TOTAL_STAGES * 2;

  const flashProg = getModeProg(activeUnit.id, 'flash');
  const quizProg = getModeProg(activeUnit.id, 'quiz');
  const activeFlashKnownSet = useMemo(
    () => new Set(flashProg.stageKnownIds[flashProg.currentStage] || []),
    [flashProg.currentStage, flashProg.stageKnownIds]
  );

  const activeUnitDonePercent = Math.round(
    ((flashProg.completedStages.length + quizProg.completedStages.length) /
      (TOTAL_STAGES * 2)) *
      100
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#032b35] text-slate-100 pb-24">
      <Header
        lang={lang}
        onChangeLang={handleLangChange}
        onBack={activeTab !== 'home' ? () => handleSelectTab('home') : undefined}
        title={headerTitle}
        msg={msg}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-5 sm:px-6 sm:py-6">
        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Active Unit App Hero Card */}
            <Card className="bg-gradient-to-br from-[#074351] via-[#053742] to-[#032b35] border-[#d4ff00]/30 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#d4ff00] bg-[#d4ff00]/10 px-3 py-1 rounded-full border border-[#d4ff00]/25 uppercase tracking-wider">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  {msg.activeUnitBadge} · {msg.unitHeader(activeUnit.id)}
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  {msg.totalUnitsDone(totalCompletedStagesAll, totalPossibleStagesAll)}
                </span>
              </div>

              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  {activeUnit.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">
                  {msg.unitSubtitles[activeUnit.id]} · {msg.wordsCount(activeUnit.words.length)}
                </p>
              </div>

              <ProgressBar
                progress={activeUnitDonePercent}
                size="sm"
                color={activeUnitDonePercent === 100 ? 'emerald' : 'indigo'}
              />

              <div className="grid grid-cols-2 gap-3 pt-1">
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => handleSelectTab('flash')}
                  leftIcon={<Layers className="w-4 h-4 text-[#d4ff00]" />}
                >
                  {msg.flashcardsLabel} ({flashProg.completedStages.length}/{TOTAL_STAGES})
                </Button>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => handleSelectTab('quiz')}
                  leftIcon={<HelpCircle className="w-4 h-4" />}
                >
                  {msg.quizLabel} ({quizProg.completedStages.length}/{TOTAL_STAGES})
                </Button>
              </div>
            </Card>

            {/* Section heading */}
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                {msg.homeTitle}
              </h2>
              <p className="text-xs text-slate-300">{msg.homeSubtitle}</p>
            </div>

            {/* Units 1-10 Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {UNITS.map(unit => {
                const fDone = getModeProg(unit.id, 'flash').completedStages.length;
                const qDone = getModeProg(unit.id, 'quiz').completedStages.length;
                const overallPercent = Math.round(
                  ((fDone + qDone) / (TOTAL_STAGES * 2)) * 100
                );
                const isSelected = unit.id === activeUnit.id;

                return (
                  <Card
                    key={unit.id}
                    className={`transition-all flex flex-col justify-between gap-3.5 ${
                      isSelected
                        ? 'bg-[#074351]/90 border-[#d4ff00]/60 ring-1 ring-[#d4ff00]/30'
                        : 'bg-[#053742]/90 border-[#d4ff00]/15 hover:border-[#d4ff00]/40'
                    }`}
                  >
                    <div
                      onClick={() => handleSelectUnit(unit.id)}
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
                        <h3 className="text-base sm:text-lg font-extrabold text-white">
                          {unit.title}
                        </h3>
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

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/50">
                      <button
                        type="button"
                        onClick={() => handleSelectUnit(unit.id, 'flash')}
                        className="flex items-center justify-between gap-1.5 py-2 px-3 rounded-xl bg-[#032b35] hover:bg-[#053742] border border-[#d4ff00]/25 text-xs font-extrabold text-white transition-all cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-[#d4ff00]" />
                          {msg.flashcardsLabel}
                        </span>
                        <span className="text-[10px] font-mono text-[#d4ff00]">
                          {fDone}/{TOTAL_STAGES}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectUnit(unit.id, 'quiz')}
                        className="flex items-center justify-between gap-1.5 py-2 px-3 rounded-xl bg-[#d4ff00] hover:bg-[#c2eb00] text-xs font-black text-[#032b35] transition-all cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5" />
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

        {/* TAB 2 & 3: FLASHCARDS OR QUIZ */}
        {activeTab !== 'home' && (
          <div className="max-w-lg mx-auto space-y-4 animate-in fade-in duration-200">
            {/* Compact App Unit + Topic Switcher */}
            <div className="bg-[#053742]/80 border border-slate-700/60 rounded-2xl p-3 space-y-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="text-[11px] font-bold text-slate-400 shrink-0 pr-1">
                  {msg.selectUnitLabel}
                </span>
                {UNITS.map(u => {
                  const active = u.id === activeUnit.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectUnit(u.id)}
                      className={`w-8 h-7 rounded-lg text-xs font-black shrink-0 transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                          : 'bg-[#032b35] text-slate-300 border-slate-700 hover:border-[#d4ff00]/40'
                      }`}
                    >
                      {u.id}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setGroupFilter(-1)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap border transition-all cursor-pointer ${
                    groupFilter === -1
                      ? 'bg-[#d4ff00]/20 text-[#d4ff00] border-[#d4ff00]/40'
                      : 'bg-[#032b35] text-slate-300 border-slate-700/80 hover:text-white'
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
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap border transition-all cursor-pointer ${
                        groupFilter === i
                          ? 'bg-[#d4ff00]/20 text-[#d4ff00] border-[#d4ff00]/40'
                          : 'bg-[#032b35] text-slate-300 border-slate-700/80 hover:text-white'
                      }`}
                    >
                      {grp} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {activeTab === 'flash' && (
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
                onSwitchToQuiz={() => handleSelectTab('quiz')}
                onBack={() => handleSelectTab('home')}
              />
            )}

            {activeTab === 'quiz' && (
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
                onBack={() => handleSelectTab('home')}
              />
            )}
          </div>
        )}
      </main>

      <BottomNavigation
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        msg={msg}
      />
    </div>
  );
}

export default App;
