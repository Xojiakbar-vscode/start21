import React, { useState, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Gamepad2,
  Share2,
  RotateCcw,
  Home as HomeIcon,
  User,
  Globe,
  Check,
} from 'lucide-react';
import navigateUnitsData from '../data/navigateA1.json';
import type {
  VocabActivity,
  VocabGameResult,
  VocabLang,
  VocabProfile,
  VocabUnit,
} from '../types/vocabGame';
import {
  formatVocabResultLine,
  loadVocabProfile,
  saveUnitResultLine,
  saveVocabProfile,
} from '../utils/vocabGameUtils';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { VocabFlashcards } from '../components/vocab-games/VocabFlashcards';
import { VocabEmojiMatch } from '../components/vocab-games/VocabEmojiMatch';
import { VocabSpelling } from '../components/vocab-games/VocabSpelling';
import { VocabSpeedQuiz } from '../components/vocab-games/VocabSpeedQuiz';
import { VocabSayIt } from '../components/vocab-games/VocabSayIt';
import { VocabLeaderboard } from '../components/vocab-games/VocabLeaderboard';
import { VocabUnitList } from '../components/vocab-games/VocabUnitList';

const UNITS = navigateUnitsData as VocabUnit[];

interface VocabGamesPageProps {
  initialUnitId?: number;
}

export const VocabGamesPage: React.FC<VocabGamesPageProps> = ({ initialUnitId }) => {
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(initialUnitId ?? null);
  const [groupFilter, setGroupFilter] = useState<number>(-1);
  const [activity, setActivity] = useState<VocabActivity>('menu');

  const [profile, setProfile] = useState<VocabProfile>(loadVocabProfile);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const [lastResult, setLastResult] = useState<VocabGameResult | null>(null);
  const [lastLine, setLastLine] = useState('');
  const [shareMsg, setShareMsg] = useState('');

  const activeUnit = useMemo(
    () => UNITS.find(u => u.id === selectedUnitId) || null,
    [selectedUnitId]
  );

  const activeWords = useMemo(() => {
    if (!activeUnit) return [];
    if (groupFilter < 0) return activeUnit.words;
    return activeUnit.words.filter(w => w.groupIndex === groupFilter);
  }, [activeUnit, groupFilter]);

  const updateProfile = (patch: Partial<VocabProfile>) => {
    setProfile(prev => {
      const next = { ...prev, ...patch };
      saveVocabProfile(next);
      return next;
    });
  };

  const handleScoreChange = useCallback((delta: number, isCorrect: boolean) => {
    setScore(s => Math.max(0, s + delta));
    if (isCorrect) {
      setStreak(st => {
        const next = st + 1;
        setBestStreak(b => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  }, []);

  const handleCompleteActivity = useCallback(
    (result: VocabGameResult) => {
      if (!activeUnit) return;
      const groupLabel = groupFilter < 0 ? null : activeUnit.groups[groupFilter] || null;
      const line = formatVocabResultLine({
        unitId: activeUnit.id,
        name: profile.name,
        activity: result.meta.act,
        groupLabel,
        score,
        ok: result.meta.ok,
        total: result.meta.total,
      });
      saveUnitResultLine(activeUnit.id, line);
      setLastLine(line);
      setLastResult(result);
      setShareMsg('');
      setActivity('result');
    },
    [activeUnit, groupFilter, profile.name, score]
  );

  const handleShareResult = async () => {
    if (!lastLine) return;
    const text = `Mening Lingo (Navigate A1) natijam:\n${lastLine}`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(lastLine);
      setShareMsg('✅ Nusxalandi! Natijani o‘qituvchiga yuborishingiz mumkin.');
    } catch {
      window.prompt('Natija qatorini nusxalang:', lastLine);
    }
  };

  const handleOpenUnit = (unitId: number) => {
    setSelectedUnitId(unitId);
    setGroupFilter(-1);
    setActivity('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Screen 1: Unit Picker (Units 1–10)
  if (!activeUnit) {
    const totalWords = UNITS.reduce((sum, u) => sum + u.words.length, 0);

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4ff00]/10 border border-[#d4ff00]/25 text-[#d4ff00] text-xs font-extrabold">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>NAVIGATE A1 · INTERAKTIV LUG‘AT O‘YINLARI</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight pt-1">
            Bo‘limni tanlang (Units 1–10)
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Jami {UNITS.length} ta bo‘lim, {totalWords} ta so‘z. Har bir bo‘limda Flashcards, Emoji Match, Spelling, Speed Quiz, Talaffuz va Reyting mavjud.
          </p>
        </div>

        {/* Language & Student Profile Card */}
        <Card className="bg-[#053742]/90 border-[#d4ff00]/20 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#d4ff00]" /> Ismingiz (natija va reyting uchun)
              </label>
              <input
                type="text"
                maxLength={24}
                value={profile.name}
                onChange={e => updateProfile({ name: e.target.value })}
                placeholder="Ismingizni yozing..."
                className="w-full bg-[#032b35] border border-slate-700/80 focus:border-[#d4ff00] rounded-xl px-4 py-2.5 text-sm font-semibold text-white placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#d4ff00]" /> Tarjima tili
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {(['uz', 'ru'] as VocabLang[]).map(code => {
                  const active = profile.lang === code && !profile.englishOnly;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => updateProfile({ lang: code, englishOnly: false })}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                          : 'bg-[#032b35] text-slate-200 border-slate-700 hover:border-[#d4ff00]/50'
                      }`}
                    >
                      {code === 'uz' ? '🇺🇿 O‘zbekcha' : '🇷🇺 Русский'}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => updateProfile({ englishOnly: !profile.englishOnly })}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    profile.englishOnly
                      ? 'bg-emerald-500 text-[#032b35] border-emerald-400'
                      : 'bg-[#032b35] text-slate-300 border-slate-700 hover:border-emerald-400/50'
                  }`}
                >
                  {profile.englishOnly && <Check className="w-3.5 h-3.5" />}
                  🇬🇧 English only
                </button>
              </div>
            </div>
          </div>
        </Card>

        {/* Units Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {UNITS.map(unit => {
            const previewEmojis = unit.words.slice(0, 4).map(w => w.emoji).join(' ');
            return (
              <Card
                key={unit.id}
                interactive
                onClick={() => handleOpenUnit(unit.id)}
                className="flex flex-col justify-between gap-4 border-[#d4ff00]/15 hover:border-[#d4ff00]/50 bg-[#053742]/85"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2.5 py-0.5 rounded-md border border-[#d4ff00]/20">
                      UNIT {String(unit.id).padStart(2, '0')}
                    </span>
                    <span className="text-lg">{previewEmojis}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-white">{unit.title}</h3>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {unit.groups.map(g => (
                      <span
                        key={g}
                        className="text-[10px] font-semibold text-slate-300 bg-[#032b35] px-2 py-0.5 rounded-md border border-slate-700/70"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-700/50 text-xs font-bold">
                  <span className="text-slate-300 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#d4ff00]" />
                    {unit.words.length} ta so‘z
                  </span>
                  <span className="text-[#d4ff00]">O‘ynash →</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Screen 2: Inside a specific Unit
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Unit Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#d4ff00]/15">
        <div className="space-y-1">
          <button
            onClick={() => {
              setSelectedUnitId(null);
              setActivity('menu');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Barcha bo‘limlar (Units 1–10)
          </button>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Unit {activeUnit.id}: {activeUnit.title}
          </h2>
        </div>

        {/* Score & Streak Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-full bg-[#053742] border border-[#d4ff00]/25 text-xs font-extrabold text-[#d4ff00]">
            ⭐ {score}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-[#053742] border border-amber-500/30 text-xs font-extrabold text-amber-300">
            🔥 {streak}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-[#053742] border border-slate-700 text-xs font-bold text-slate-200">
            {profile.englishOnly ? '🇬🇧 English' : profile.lang === 'ru' ? '🇷🇺 RU' : '🇺🇿 UZ'}
          </span>
        </div>
      </div>

      {/* Activity Switcher */}
      {activity === 'menu' && (
        <div className="space-y-6">
          {/* Topic Group Selector */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-200">1. So‘zlar guruhini tanlang</h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setGroupFilter(-1)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                  groupFilter === -1
                    ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                    : 'bg-[#053742] text-slate-200 border-slate-700 hover:border-[#d4ff00]/50'
                }`}
              >
                ⭐ Barchasi ({activeUnit.words.length})
              </button>
              {activeUnit.groups.map((grp, i) => {
                const cnt = activeUnit.words.filter(w => w.groupIndex === i).length;
                return (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setGroupFilter(i)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                      groupFilter === i
                        ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                        : 'bg-[#053742] text-slate-200 border-slate-700 hover:border-[#d4ff00]/50'
                    }`}
                  >
                    {grp} ({cnt})
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6 Games + Word List */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-slate-200">2. Mashq turini tanlang</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setActivity('flash')}
                className="p-5 rounded-2xl bg-gradient-to-br from-sky-600/90 to-cyan-700/90 hover:brightness-110 text-white text-left transition-all cursor-pointer shadow-lg border border-sky-400/30"
              >
                <div className="text-3xl mb-2">🃏</div>
                <div className="text-lg font-black">Flashcards</div>
                <div className="text-xs text-sky-100 mt-0.5">So‘zlarni kartochkada o‘rganish</div>
              </button>

              <button
                type="button"
                onClick={() => setActivity('match')}
                className="p-5 rounded-2xl bg-gradient-to-br from-rose-600/90 to-pink-700/90 hover:brightness-110 text-white text-left transition-all cursor-pointer shadow-lg border border-rose-400/30"
              >
                <div className="text-3xl mb-2">🎯</div>
                <div className="text-lg font-black">Emoji Match</div>
                <div className="text-xs text-rose-100 mt-0.5">So‘z va rasm/tarjimani moslash</div>
              </button>

              <button
                type="button"
                onClick={() => setActivity('spell')}
                className="p-5 rounded-2xl bg-gradient-to-br from-violet-600/90 to-purple-700/90 hover:brightness-110 text-white text-left transition-all cursor-pointer shadow-lg border border-violet-400/30"
              >
                <div className="text-3xl mb-2">✏️</div>
                <div className="text-lg font-black">Spelling Challenge</div>
                <div className="text-xs text-violet-100 mt-0.5">Tushib qolgan harflarni to‘ldirish</div>
              </button>

              <button
                type="button"
                onClick={() => setActivity('quiz')}
                className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/90 to-orange-600/90 hover:brightness-110 text-white text-left transition-all cursor-pointer shadow-lg border border-amber-300/30"
              >
                <div className="text-3xl mb-2">⚡</div>
                <div className="text-lg font-black">Speed Quiz</div>
                <div className="text-xs text-amber-100 mt-0.5">Vaqtga qarshi tezkor test</div>
              </button>

              <button
                type="button"
                onClick={() => setActivity('say')}
                className="p-5 rounded-2xl bg-gradient-to-br from-emerald-600/90 to-teal-700/90 hover:brightness-110 text-white text-left transition-all cursor-pointer shadow-lg border border-emerald-400/30"
              >
                <div className="text-3xl mb-2">🎤</div>
                <div className="text-lg font-black">Say it!</div>
                <div className="text-xs text-emerald-100 mt-0.5">Har bir so‘zni talaffuz qilish</div>
              </button>

              <button
                type="button"
                onClick={() => setActivity('board')}
                className="p-5 rounded-2xl bg-gradient-to-br from-indigo-600/90 to-slate-700/90 hover:brightness-110 text-white text-left transition-all cursor-pointer shadow-lg border border-indigo-400/30"
              >
                <div className="text-3xl mb-2">🏆</div>
                <div className="text-lg font-black">Leaderboard</div>
                <div className="text-xs text-indigo-100 mt-0.5">Sinf reytingi va natijalarim</div>
              </button>
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setActivity('list')}
                leftIcon={<BookOpen className="w-4 h-4" />}
              >
                📋 Barcha so‘zlar ro‘yxatini ko‘rish ({activeWords.length} ta)
              </Button>
            </div>
          </div>
        </div>
      )}

      {activity === 'flash' && (
        <VocabFlashcards
          words={activeWords}
          lang={profile.lang}
          englishOnly={profile.englishOnly}
          onBack={() => setActivity('menu')}
          onFinish={count =>
            handleCompleteActivity({
              title: 'Flashcards yakunlandi! 🎉',
              text: `Siz barcha ${count} ta so‘zni ko‘rib chiqdingiz.`,
              meta: { act: 'Flashcards', ok: count, total: count },
              replayActivity: 'flash',
            })
          }
        />
      )}

      {activity === 'match' && (
        <VocabEmojiMatch
          words={activeWords}
          lang={profile.lang}
          englishOnly={profile.englishOnly}
          onScoreChange={handleScoreChange}
          onBack={() => setActivity('menu')}
          onFinish={total =>
            handleCompleteActivity({
              title: 'Ajoyib moslash! 🎯',
              text: `Siz barcha ${total} ta so‘zni to‘g‘ri topdingiz.`,
              meta: { act: 'Match', ok: total, total },
              replayActivity: 'match',
            })
          }
        />
      )}

      {activity === 'spell' && (
        <VocabSpelling
          words={activeWords}
          lang={profile.lang}
          englishOnly={profile.englishOnly}
          onScoreChange={handleScoreChange}
          onBack={() => setActivity('menu')}
          onFinish={(ok, total) =>
            handleCompleteActivity({
              title: 'Imlo yulduzi! ✏️',
              text: `Siz ${total} ta so‘zdan ${ok} tasini to‘g‘ri yozdingiz.`,
              meta: { act: 'Spelling', ok, total },
              replayActivity: 'spell',
            })
          }
        />
      )}

      {activity === 'quiz' && (
        <VocabSpeedQuiz
          words={activeWords}
          allUnitWords={activeUnit.words}
          lang={profile.lang}
          englishOnly={profile.englishOnly}
          onScoreChange={handleScoreChange}
          onBack={() => setActivity('menu')}
          onFinish={(ok, total) =>
            handleCompleteActivity({
              title: 'Tezkor test tugadi! ⚡',
              text: `Siz ${total} ta savoldan ${ok} tasiga to‘g‘ri javob berdingiz.`,
              meta: { act: 'Quiz', ok, total },
              replayActivity: 'quiz',
            })
          }
        />
      )}

      {activity === 'say' && (
        <VocabSayIt
          words={activeWords}
          lang={profile.lang}
          englishOnly={profile.englishOnly}
          onScoreChange={handleScoreChange}
          onBack={() => setActivity('menu')}
          onFinish={(ok, total) =>
            handleCompleteActivity({
              title: 'Talaffuz ustasi! 🎤',
              text: `Siz ${total} ta so‘zni mashq qildingiz (${ok} tasi muvaffaqiyatli).`,
              meta: { act: 'Say it', ok, total },
              replayActivity: 'say',
            })
          }
        />
      )}

      {activity === 'list' && (
        <VocabUnitList
          unitId={activeUnit.id}
          unitTitle={activeUnit.title}
          groups={activeUnit.groups}
          words={activeWords}
          lang={profile.lang}
          onBack={() => setActivity('menu')}
        />
      )}

      {activity === 'board' && (
        <VocabLeaderboard
          unitId={activeUnit.id}
          unitTitle={activeUnit.title}
          onBack={() => setActivity('menu')}
        />
      )}

      {activity === 'result' && lastResult && (
        <Card className="max-w-lg mx-auto text-center space-y-5 py-8 bg-[#053742]/95 border-[#d4ff00]/30 animate-in zoom-in-95 duration-200">
          <div className="text-5xl">
            {score >= 150 ? '🏆🏆🏆' : score >= 70 ? '🏆🏆' : '🏆'}
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-white">{lastResult.title}</h3>
            <p className="text-sm text-slate-300">
              {lastResult.text} Umumiy ball: <strong className="text-[#d4ff00]">{score} ⭐</strong>
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-extrabold">
              ⭐ {score} ball
            </span>
            <span className="px-3 py-1 rounded-full bg-rose-400/20 text-rose-300 border border-rose-400/30 text-xs font-extrabold">
              🔥 Eng yaxshi seriya: {bestStreak}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#d4ff00]/15 text-[#d4ff00] border border-[#d4ff00]/30 text-xs font-extrabold">
              📚 {groupFilter < 0 ? 'Barcha so‘zlar' : activeUnit.groups[groupFilter]}
            </span>
          </div>

          {shareMsg && <p className="text-xs font-bold text-emerald-400">{shareMsg}</p>}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button
              variant="primary"
              onClick={() => setActivity(lastResult.replayActivity)}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Yana o‘ynash
            </Button>
            <Button
              variant="success"
              onClick={handleShareResult}
              leftIcon={<Share2 className="w-4 h-4" />}
            >
              O‘qituvchiga yuborish
            </Button>
            <Button
              variant="secondary"
              onClick={() => setActivity('menu')}
              leftIcon={<HomeIcon className="w-4 h-4" />}
            >
              Menyu
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
