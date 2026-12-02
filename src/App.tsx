import { useState, useMemo, useCallback, useEffect } from 'react';
import { BookOpen, CheckCircle2, ChevronRight } from 'lucide-react';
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
import { BottomNavigation, type AppTab } from './components/layout/BottomNavigation';
import { Card } from './components/ui/Card';
import { ProgressBar } from './components/ui/ProgressBar';
import { VocabFlashcards } from './components/vocab-games/VocabFlashcards';
import { VocabQuiz } from './components/vocab-games/VocabQuiz';

const UNITS = navigateUnitsData as VocabUnit[];

export function App() {
  const [lang, setLang] = useState<VocabLang>(loadSavedLang);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [flashUnitId, setFlashUnitId] = useState<number | null>(null);
  const [quizUnitId, setQuizUnitId] = useState<number | null>(null);
  const [groupFilter, setGroupFilter] = useState<number>(-1);
  const [stageProgress, setStageProgress] =
    useState<AllStageProgress>(loadAllStageProgress);

  const msg = useMemo(() => getMessages(lang), [lang]);

  useEffect(() => {
    document.title = msg.docTitle;
    document.documentElement.lang = lang;
  }, [lang, msg.docTitle]);

  const currentModeUnitId =
    activeTab === 'flash' ? flashUnitId : activeTab === 'quiz' ? quizUnitId : null;

  const activeUnit = useMemo(
    () =>
      currentModeUnitId !== null
        ? UNITS.find(u => u.id === currentModeUnitId) || null
        : null,
    [currentModeUnitId]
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

  const handleSelectTab = (tab: AppTab) => {
    stopSpeech();
    if (tab === 'flash' && activeTab === 'flash') {
      setFlashUnitId(null);
    } else if (tab === 'quiz' && activeTab === 'quiz') {
      setQuizUnitId(null);
    }
    setActiveTab(tab);
    setGroupFilter(-1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenUnitInTab = (tab: 'flash' | 'quiz', unitId: number) => {
    stopSpeech();
    setGroupFilter(-1);
    if (tab === 'flash') {
      setFlashUnitId(unitId);
    } else {
      setQuizUnitId(unitId);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackInTab = () => {
    stopSpeech();
    setGroupFilter(-1);
    if (activeTab === 'flash') {
      setFlashUnitId(null);
    } else if (activeTab === 'quiz') {
      setQuizUnitId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headerTitle =
    activeTab === 'flash'
      ? activeUnit
        ? `${msg.unitHeader(activeUnit.id)} · ${msg.flashcardsLabel}`
        : msg.flashcardsLabel
      : activeTab === 'quiz'
      ? activeUnit
        ? `${msg.unitHeader(activeUnit.id)} · ${msg.quizLabel}`
        : msg.quizLabel
      : undefined;

  const totalFlashDone = UNITS.reduce(
    (sum, u) => sum + getModeProg(u.id, 'flash').completedStages.length,
    0
  );
  const totalQuizDone = UNITS.reduce(
    (sum, u) => sum + getModeProg(u.id, 'quiz').completedStages.length,
    0
  );
  const totalDone = totalFlashDone + totalQuizDone;
  const totalPossiblePerMode = UNITS.length * TOTAL_STAGES;
  const totalPossibleAll = totalPossiblePerMode * 2;
  const overallPercent = Math.round((totalDone / totalPossibleAll) * 100);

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

  const renderUnitList = (tab: 'flash' | 'quiz') => (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-black text-white">
          {tab === 'flash' ? `🃏 ${msg.flashcardsLabel}` : `📝 ${msg.quizLabel}`}
        </h1>
        <p className="text-xs text-slate-300">
          {tab === 'flash' ? msg.flashTabSubtitle : msg.quizTabSubtitle}
        </p>
      </div>

      <div className="space-y-3">
        {UNITS.map(unit => {
          const doneStages = getModeProg(unit.id, tab).completedStages.length;
          const pct = Math.round((doneStages / TOTAL_STAGES) * 100);
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => handleOpenUnitInTab(tab, unit.id)}
              className="w-full text-left p-4 rounded-2xl bg-[#053742]/90 hover:bg-[#074351] border border-[#d4ff00]/20 hover:border-[#d4ff00]/55 transition-all cursor-pointer space-y-2.5 shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2 py-0.5 rounded-md border border-[#d4ff00]/20">
                      {msg.unitLabel(unit.id)}
                    </span>
                    <span className="text-[11px] text-slate-300 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-[#d4ff00]" />
                      {msg.wordsCount(unit.words.length)}
                    </span>
                  </div>
                  <h2 className="text-base font-extrabold text-white truncate pt-0.5">
                    {unit.title}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {msg.unitSubtitles[unit.id]}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-extrabold text-[#d4ff00] font-mono">
                    {doneStages}/{TOTAL_STAGES}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>

              {doneStages > 0 && (
                <ProgressBar
                  progress={pct}
                  size="sm"
                  color={pct === 100 ? 'emerald' : 'indigo'}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderTopicFilter = (unit: VocabUnit) => (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
      <button
        type="button"
        onClick={() => setGroupFilter(-1)}
        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-all cursor-pointer ${
          groupFilter === -1
            ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
            : 'bg-[#053742] text-slate-200 border-slate-700 hover:border-[#d4ff00]/40'
        }`}
      >
        {msg.allTopics(unit.words.length)}
      </button>
      {unit.groups.map((grp, i) => {
        const count = unit.words.filter(w => w.groupIndex === i).length;
        return (
          <button
            key={grp}
            type="button"
            onClick={() => setGroupFilter(i)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-all cursor-pointer ${
              groupFilter === i
                ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                : 'bg-[#053742] text-slate-200 border-slate-700 hover:border-[#d4ff00]/40'
            }`}
          >
            {grp} ({count})
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#032b35] text-slate-100 pb-24">
      <Header
        lang={lang}
        onChangeLang={handleLangChange}
        onBack={activeUnit ? handleBackInTab : undefined}
        title={headerTitle}
        msg={msg}
      />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5 sm:px-6 sm:py-6">
        {/* TAB 1: HOME (Minimal & Clean) */}
        {activeTab === 'home' && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <Card className="bg-gradient-to-br from-[#074351] via-[#053742] to-[#032b35] border-[#d4ff00]/25 p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {msg.homeTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">{msg.homeSubtitle}</p>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1.5 text-[#d4ff00]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {msg.totalUnitsDone(totalDone, totalPossibleAll)}
                  </span>
                  <span className="text-slate-300">{overallPercent}%</span>
                </div>
                <ProgressBar
                  progress={overallPercent}
                  size="md"
                  color={overallPercent === 100 ? 'emerald' : 'indigo'}
                />
              </div>
            </Card>

            {/* Two Primary App Mode Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleSelectTab('flash')}
                className="p-6 rounded-3xl bg-[#053742] hover:bg-[#074351] border-2 border-[#d4ff00]/25 hover:border-[#d4ff00] text-left transition-all cursor-pointer space-y-3 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">🃏</span>
                  <span className="text-xs font-black text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-full border border-[#d4ff00]/20">
                    {msg.stagesShort(totalFlashDone, totalPossiblePerMode)}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-black text-white">{msg.flashcardsLabel}</h2>
                  <p className="text-xs text-slate-300 mt-1">{msg.flashcardsDesc}</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectTab('quiz')}
                className="p-6 rounded-3xl bg-[#053742] hover:bg-[#074351] border-2 border-[#d4ff00]/25 hover:border-[#d4ff00] text-left transition-all cursor-pointer space-y-3 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">📝</span>
                  <span className="text-xs font-black text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-full border border-[#d4ff00]/20">
                    {msg.stagesShort(totalQuizDone, totalPossiblePerMode)}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-black text-white">{msg.quizLabel}</h2>
                  <p className="text-xs text-slate-300 mt-1">{msg.quizDesc}</p>
                </div>
              </button>
            </div>

            {/* Compact 10-Stage Cycle Rule */}
            <div className="bg-[#053742]/70 border border-slate-700/60 rounded-2xl p-4 space-y-1 text-center">
              <div className="text-xs font-black text-[#d4ff00]">
                {msg.stageCycleSummary}
              </div>
              <div className="text-xs text-slate-300">
                {msg.stagesEnToTr} · {msg.stagesTrToEn}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FLASHCARDS -> First show Units 1..10, then words inside selected Unit */}
        {activeTab === 'flash' && !activeUnit && renderUnitList('flash')}

        {activeTab === 'flash' && activeUnit && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {renderTopicFilter(activeUnit)}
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
              onSwitchToQuiz={() => handleOpenUnitInTab('quiz', activeUnit.id)}
              onBack={handleBackInTab}
            />
          </div>
        )}

        {/* TAB 3: QUIZ -> First show Units 1..10, then quiz inside selected Unit */}
        {activeTab === 'quiz' && !activeUnit && renderUnitList('quiz')}

        {activeTab === 'quiz' && activeUnit && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {renderTopicFilter(activeUnit)}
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
              onBack={handleBackInTab}
            />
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
