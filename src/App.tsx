import { useState, useMemo, useCallback } from 'react';
import { Layers, HelpCircle, BookOpen, CheckCircle2 } from 'lucide-react';
import navigateUnitsData from './data/navigateA1.json';
import type { QuizFlashMode, VocabLang, VocabUnit } from './types/vocabGame';
import {
  loadKnownWordIds,
  loadSavedLang,
  saveKnownWordIds,
  saveLang,
} from './utils/vocabGameUtils';
import { Header } from './components/layout/Header';
import { Card } from './components/ui/Card';
import { ProgressBar } from './components/ui/ProgressBar';
import { VocabFlashcards } from './components/vocab-games/VocabFlashcards';
import { VocabQuiz } from './components/vocab-games/VocabQuiz';

const UNITS = navigateUnitsData as VocabUnit[];

function loadAllKnownMap(): Record<number, number[]> {
  const map: Record<number, number[]> = {};
  for (const unit of UNITS) {
    map[unit.id] = loadKnownWordIds(unit.id);
  }
  return map;
}

export function App() {
  const [lang, setLang] = useState<VocabLang>(loadSavedLang);
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [groupFilter, setGroupFilter] = useState<number>(-1);
  const [mode, setMode] = useState<QuizFlashMode | null>(null);
  const [knownByUnit, setKnownByUnit] = useState<Record<number, number[]>>(loadAllKnownMap);

  const activeUnit = useMemo(
    () => UNITS.find(u => u.id === selectedUnitId) || null,
    [selectedUnitId]
  );

  const activeWords = useMemo(() => {
    if (!activeUnit) return [];
    if (groupFilter < 0) return activeUnit.words;
    return activeUnit.words.filter(w => w.groupIndex === groupFilter);
  }, [activeUnit, groupFilter]);

  const activeKnownSet = useMemo(() => {
    if (!activeUnit) return new Set<number>();
    return new Set(knownByUnit[activeUnit.id] || []);
  }, [activeUnit, knownByUnit]);

  const handleMarkKnown = useCallback(
    (wordId: number) => {
      if (!activeUnit) return;
      const unitId = activeUnit.id;
      setKnownByUnit(prev => {
        const current = prev[unitId] || [];
        if (current.includes(wordId)) return prev;
        const nextList = [...current, wordId];
        saveKnownWordIds(unitId, nextList);
        return { ...prev, [unitId]: nextList };
      });
    },
    [activeUnit]
  );

  const handleResetKnown = useCallback(
    (wordIds: number[]) => {
      if (!activeUnit) return;
      const unitId = activeUnit.id;
      const toRemove = new Set(wordIds);
      setKnownByUnit(prev => {
        const current = prev[unitId] || [];
        const nextList = current.filter(id => !toRemove.has(id));
        saveKnownWordIds(unitId, nextList);
        return { ...prev, [unitId]: nextList };
      });
    },
    [activeUnit]
  );

  const handleLangChange = (nextLang: VocabLang) => {
    setLang(nextLang);
    saveLang(nextLang);
  };

  const handleOpenUnit = (unitId: number, directMode: QuizFlashMode | null = null) => {
    setSelectedUnitId(unitId);
    setGroupFilter(-1);
    setMode(directMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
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
      ? `Unit ${activeUnit.id} · Flashcards`
      : mode === 'quiz'
      ? `Unit ${activeUnit.id} · Quiz`
      : `Unit ${activeUnit.id} · ${activeUnit.title}`
    : undefined;

  const totalWordsAll = UNITS.reduce((s, u) => s + u.words.length, 0);
  const totalKnownAll = UNITS.reduce(
    (s, u) => s + (knownByUnit[u.id]?.length || 0),
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#032b35] text-slate-100">
      <Header
        lang={lang}
        onChangeLang={handleLangChange}
        onBack={selectedUnitId !== null ? handleBack : undefined}
        title={headerTitle}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
        {/* 1. Home: Units 1-10 */}
        {!activeUnit && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Navigate A1 · Bo‘limlar
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">
                  Bo‘limni tanlang va so‘zlarni Flashcards yoki Quiz orqali mustahkamlang.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#053742] border border-[#d4ff00]/20 text-xs font-extrabold text-[#d4ff00] self-start sm:self-auto">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>
                  Yodlandi: {totalKnownAll} / {totalWordsAll} so‘z
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {UNITS.map(unit => {
                const knownCount = knownByUnit[unit.id]?.length || 0;
                const percent = Math.round((knownCount / unit.words.length) * 100);
                const isDone = knownCount === unit.words.length;

                return (
                  <Card
                    key={unit.id}
                    className="bg-[#053742]/90 border-[#d4ff00]/20 hover:border-[#d4ff00]/45 transition-all flex flex-col justify-between gap-4"
                  >
                    <div
                      onClick={() => handleOpenUnit(unit.id, null)}
                      className="cursor-pointer space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2.5 py-0.5 rounded-md border border-[#d4ff00]/20">
                          UNIT {unit.id}
                        </span>
                        <span
                          className={`text-xs font-bold flex items-center gap-1 ${
                            isDone ? 'text-emerald-400' : 'text-slate-300'
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#d4ff00]" />
                          {knownCount}/{unit.words.length} yodlandi
                        </span>
                      </div>

                      <h2 className="text-lg font-extrabold text-white">{unit.title}</h2>

                      {knownCount > 0 && (
                        <ProgressBar
                          progress={percent}
                          size="sm"
                          color={isDone ? 'emerald' : 'indigo'}
                        />
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-700/50">
                      <button
                        type="button"
                        onClick={() => handleOpenUnit(unit.id, 'flash')}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#032b35] hover:bg-[#074351] border border-[#d4ff00]/25 text-xs font-extrabold text-white transition-all cursor-pointer"
                      >
                        <Layers className="w-4 h-4 text-[#d4ff00]" />
                        Flashcards
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenUnit(unit.id, 'quiz')}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#d4ff00] hover:bg-[#c2eb00] text-xs font-black text-[#032b35] transition-all cursor-pointer"
                      >
                        <HelpCircle className="w-4 h-4" />
                        Quiz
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
                UNIT {activeUnit.id}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white">{activeUnit.title}</h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Tanlangan so‘zlar: {activeWords.length} ta · Yodlangan:{' '}
                {activeWords.filter(w => activeKnownSet.has(w.id)).length} ta
              </p>
            </div>

            {/* Topic filter */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-300">Mavzu bo‘yicha tanlash:</p>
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
                  Barchasi ({activeUnit.words.length})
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                type="button"
                onClick={() => setMode('flash')}
                className="p-6 rounded-2xl bg-[#053742] hover:bg-[#074351] border-2 border-[#d4ff00]/30 hover:border-[#d4ff00] text-left transition-all cursor-pointer space-y-2"
              >
                <div className="text-4xl">🃏</div>
                <div className="text-xl font-black text-white">Flashcards</div>
                <p className="text-xs text-slate-300">
                  Bilmagan so‘zlaringiz to‘liq yodlanguncha qayta chiqadi.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('quiz')}
                className="p-6 rounded-2xl bg-[#053742] hover:bg-[#074351] border-2 border-[#d4ff00]/30 hover:border-[#d4ff00] text-left transition-all cursor-pointer space-y-2"
              >
                <div className="text-4xl">📝</div>
                <div className="text-xl font-black text-white">Quiz</div>
                <p className="text-xs text-slate-300">
                  O‘zbekcha / Ruscha tarjima bo‘yicha 4 variantli test.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* 3. Active Mode: Flashcards or Quiz */}
        {activeUnit && mode === 'flash' && (
          <VocabFlashcards
            key={`flash-${activeUnit.id}-${groupFilter}`}
            words={activeWords}
            lang={lang}
            knownIds={activeKnownSet}
            onMarkKnown={handleMarkKnown}
            onResetKnown={handleResetKnown}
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
            onBack={() => setMode(null)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
