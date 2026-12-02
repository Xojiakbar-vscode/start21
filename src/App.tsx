import { useState, useMemo, useCallback, useEffect } from 'react';
import { BookOpen, CheckCircle2, ChevronRight, Layers, HelpCircle } from 'lucide-react';
import navigateUnitsData from './data/navigateA1.json';
import type { StudyDirection, VocabLang, VocabUnit } from './types/vocabGame';
import { getMessages } from './utils/i18n';
import {
  clearAllStudyProgress,
  flashKnownKey,
  loadAutoSpeak,
  loadDirection,
  loadFlashKnownMap,
  loadQuizBestMap,
  loadQuizLimit,
  loadSavedLang,
  saveAutoSpeak,
  saveDirection,
  saveFlashKnownMap,
  saveLang,
  saveQuizBestMap,
  saveQuizLimit,
  type FlashKnownMap,
  type QuizBestMap,
  type QuizLimitOption,
} from './utils/vocabGameUtils';
import { stopSpeech } from './utils/speech';
import { Header } from './components/layout/Header';
import { BottomNavigation, type AppTab } from './components/layout/BottomNavigation';
import { Card } from './components/ui/Card';
import { ProgressBar } from './components/ui/ProgressBar';
import { VocabFlashcards } from './components/vocab-games/VocabFlashcards';
import { VocabQuiz } from './components/vocab-games/VocabQuiz';
import { SettingsView } from './components/settings/SettingsView';

const UNITS = navigateUnitsData as VocabUnit[];

export function App() {
  const [lang, setLang] = useState<VocabLang>(loadSavedLang);
  const [direction, setDirection] = useState<StudyDirection>(loadDirection);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(loadAutoSpeak);
  const [quizLimit, setQuizLimit] = useState<QuizLimitOption>(loadQuizLimit);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const [flashUnitId, setFlashUnitId] = useState<number | null>(null);
  const [quizUnitId, setQuizUnitId] = useState<number | null>(null);
  const [groupFilter, setGroupFilter] = useState<number>(-1);

  const [flashKnownMap, setFlashKnownMap] = useState<FlashKnownMap>(loadFlashKnownMap);
  const [quizBestMap, setQuizBestMap] = useState<QuizBestMap>(loadQuizBestMap);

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

  const activeKnownSet = useMemo(() => {
    if (!activeUnit) return new Set<number>();
    const key = flashKnownKey(activeUnit.id, direction);
    return new Set(flashKnownMap[key] || []);
  }, [activeUnit, direction, flashKnownMap]);

  const handleMarkKnown = useCallback(
    (wordId: number) => {
      if (!activeUnit) return;
      const key = flashKnownKey(activeUnit.id, direction);
      setFlashKnownMap(prev => {
        const list = prev[key] || [];
        if (list.includes(wordId)) return prev;
        const nextMap = { ...prev, [key]: [...list, wordId] };
        saveFlashKnownMap(nextMap);
        return nextMap;
      });
    },
    [activeUnit, direction]
  );

  const handleUnmarkKnown = useCallback(
    (wordId: number) => {
      if (!activeUnit) return;
      const key = flashKnownKey(activeUnit.id, direction);
      setFlashKnownMap(prev => {
        const list = prev[key] || [];
        if (!list.includes(wordId)) return prev;
        const nextMap = { ...prev, [key]: list.filter(id => id !== wordId) };
        saveFlashKnownMap(nextMap);
        return nextMap;
      });
    },
    [activeUnit, direction]
  );

  const handleResetKnown = useCallback(
    (wordIds: number[]) => {
      if (!activeUnit) return;
      const key = flashKnownKey(activeUnit.id, direction);
      const removeSet = new Set(wordIds);
      setFlashKnownMap(prev => {
        const list = prev[key] || [];
        const nextMap = { ...prev, [key]: list.filter(id => !removeSet.has(id)) };
        saveFlashKnownMap(nextMap);
        return nextMap;
      });
    },
    [activeUnit, direction]
  );

  const handleFinishQuiz = useCallback(
    (percent: number) => {
      if (!activeUnit) return;
      const uid = activeUnit.id;
      setQuizBestMap(prev => {
        const best = Math.max(prev[uid] || 0, percent);
        const nextMap = { ...prev, [uid]: best };
        saveQuizBestMap(nextMap);
        return nextMap;
      });
    },
    [activeUnit]
  );

  const handleLangChange = (nextLang: VocabLang) => {
    setLang(nextLang);
    saveLang(nextLang);
  };

  const handleDirectionChange = (dir: StudyDirection) => {
    stopSpeech();
    setDirection(dir);
    saveDirection(dir);
  };

  const handleAutoSpeakChange = (enabled: boolean) => {
    if (!enabled) stopSpeech();
    setAutoSpeak(enabled);
    saveAutoSpeak(enabled);
  };

  const handleQuizLimitChange = (nextLimit: QuizLimitOption) => {
    setQuizLimit(nextLimit);
    saveQuizLimit(nextLimit);
  };

  const handleResetAllProgress = () => {
    stopSpeech();
    clearAllStudyProgress();
    setFlashKnownMap({});
    setQuizBestMap({});
    setResetVersion(v => v + 1);
  };

  const handleSelectTab = (tab: AppTab) => {
    stopSpeech();
    setIsSettingsOpen(false);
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
    setIsSettingsOpen(false);
    setGroupFilter(-1);
    if (tab === 'flash') {
      setFlashUnitId(unitId);
    } else {
      setQuizUnitId(unitId);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeaderBack = () => {
    stopSpeech();
    if (isSettingsOpen) {
      setIsSettingsOpen(false);
      return;
    }
    setGroupFilter(-1);
    if (activeTab === 'flash') {
      setFlashUnitId(null);
    } else if (activeTab === 'quiz') {
      setQuizUnitId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headerTitle = isSettingsOpen
    ? msg.settingsTitle
    : activeTab === 'flash'
    ? activeUnit
      ? `${msg.unitHeader(activeUnit.id)} · ${msg.flashcardsLabel}`
      : msg.flashcardsLabel
    : activeTab === 'quiz'
    ? activeUnit
      ? `${msg.unitHeader(activeUnit.id)} · ${msg.quizLabel}`
      : msg.quizLabel
    : undefined;

  const totalWordsAll = UNITS.reduce((s, u) => s + u.words.length, 0);
  const totalKnownFlash = UNITS.reduce(
    (s, u) => s + (flashKnownMap[flashKnownKey(u.id, direction)]?.length || 0),
    0
  );
  const overallFlashPercent = Math.round((totalKnownFlash / totalWordsAll) * 100);
  const completedQuizUnits = UNITS.filter(u => (quizBestMap[u.id] || 0) > 0).length;

  const renderUnitList = (tab: 'flash' | 'quiz') => (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
          {tab === 'flash' ? (
            <Layers className="w-6 h-6 text-[#d4ff00]" />
          ) : (
            <HelpCircle className="w-6 h-6 text-[#d4ff00]" />
          )}
          <span>{tab === 'flash' ? msg.flashcardsLabel : msg.quizLabel}</span>
        </h1>
        <p className="text-xs text-slate-300">
          {tab === 'flash' ? msg.flashTabSubtitle : msg.quizTabSubtitle}
        </p>
      </div>

      <div className="space-y-3">
        {UNITS.map(unit => {
          const flashDone =
            flashKnownMap[flashKnownKey(unit.id, direction)]?.length || 0;
          const quizBest = quizBestMap[unit.id] || 0;
          const pct =
            tab === 'flash'
              ? Math.round((flashDone / unit.words.length) * 100)
              : quizBest;
          const badgeText =
            tab === 'flash'
              ? `${flashDone}/${unit.words.length}`
              : quizBest > 0
              ? `${quizBest}%`
              : '';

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
                  {badgeText && (
                    <span className="text-xs font-extrabold text-[#d4ff00] font-mono">
                      {badgeText}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>

              {pct > 0 && (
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
        isSettingsOpen={isSettingsOpen}
        onOpenSettings={() => {
          stopSpeech();
          setIsSettingsOpen(open => !open);
        }}
        onBack={isSettingsOpen || activeUnit ? handleHeaderBack : undefined}
        title={headerTitle}
        msg={msg}
      />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5 sm:px-6 sm:py-6">
        {isSettingsOpen && (
          <SettingsView
            lang={lang}
            direction={direction}
            autoSpeak={autoSpeak}
            quizLimit={quizLimit}
            msg={msg}
            onChangeLang={handleLangChange}
            onChangeDirection={handleDirectionChange}
            onChangeAutoSpeak={handleAutoSpeakChange}
            onChangeQuizLimit={handleQuizLimitChange}
            onResetAllProgress={handleResetAllProgress}
          />
        )}

        <div className={isSettingsOpen ? 'hidden' : ''}>
          {/* TAB 1: HOME */}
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
                      {msg.totalKnownSummary(totalKnownFlash, totalWordsAll)}
                    </span>
                    <span className="text-slate-300">{overallFlashPercent}%</span>
                  </div>
                  <ProgressBar
                    progress={overallFlashPercent}
                    size="md"
                    color={overallFlashPercent === 100 ? 'emerald' : 'indigo'}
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
                    <div className="w-11 h-11 rounded-2xl bg-[#d4ff00]/15 border border-[#d4ff00]/30 flex items-center justify-center text-[#d4ff00]">
                      <Layers className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-black text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-full border border-[#d4ff00]/20">
                      {totalKnownFlash}/{totalWordsAll}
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
                    <div className="w-11 h-11 rounded-2xl bg-[#d4ff00]/15 border border-[#d4ff00]/30 flex items-center justify-center text-[#d4ff00]">
                      <HelpCircle className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-black text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-full border border-[#d4ff00]/20">
                      {msg.quizCompletedUnits(completedQuizUnits, UNITS.length)}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">{msg.quizLabel}</h2>
                    <p className="text-xs text-slate-300 mt-1">{msg.quizDesc}</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: FLASHCARDS */}
          {activeTab === 'flash' && !activeUnit && renderUnitList('flash')}

          {activeTab === 'flash' && activeUnit && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {renderTopicFilter(activeUnit)}
              <VocabFlashcards
                key={`flash-${activeUnit.id}-${groupFilter}-${resetVersion}`}
                words={activeWords}
                lang={lang}
                msg={msg}
                direction={direction}
                autoSpeak={autoSpeak}
                isPaused={isSettingsOpen}
                knownIds={activeKnownSet}
                onMarkKnown={handleMarkKnown}
                onUnmarkKnown={handleUnmarkKnown}
                onResetKnown={handleResetKnown}
                onSwitchToQuiz={() => handleOpenUnitInTab('quiz', activeUnit.id)}
                onBack={handleHeaderBack}
              />
            </div>
          )}

          {/* TAB 3: QUIZ */}
          {activeTab === 'quiz' && !activeUnit && renderUnitList('quiz')}

          {activeTab === 'quiz' && activeUnit && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {renderTopicFilter(activeUnit)}
              <VocabQuiz
                key={`quiz-${activeUnit.id}-${groupFilter}-${resetVersion}`}
                words={activeWords}
                allUnitWords={activeUnit.words}
                lang={lang}
                msg={msg}
                direction={direction}
                autoSpeak={autoSpeak}
                isPaused={isSettingsOpen}
                limit={quizLimit}
                onFinishQuiz={handleFinishQuiz}
                onBack={handleHeaderBack}
              />
            </div>
          )}
        </div>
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
