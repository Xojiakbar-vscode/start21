import React, { useState } from 'react';
import { BookOpen, MessageSquareText, FileSpreadsheet, Award, Volume2, ArrowLeft, ArrowRight, CheckCircle2, Play } from 'lucide-react';
import type { LessonData } from '../types/lesson';
import type { LessonProgress, ExamResultRecord } from '../types/progress';
import { VocabularyList } from '../components/lesson/VocabularyList';
import { VocabularyPractice } from '../components/practice/VocabularyPractice';
import { SentencePractice } from '../components/practice/SentencePractice';
import { WorksheetRenderer } from '../components/worksheet/WorksheetRenderer';
import { ExamScreen } from '../components/exam/ExamScreen';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

type LessonSectionTab = 'overview' | 'vocab' | 'vocab_practice' | 'sentence' | 'worksheet' | 'exam';

interface LessonDetailProps {
  lesson: LessonData;
  progress?: LessonProgress;
  onUpdateScore: (section: 'vocab' | 'sentence' | 'worksheet' | 'exam', score: number) => void;
  onSaveExam: (record: ExamResultRecord) => void;
  onAddToRetry: (items: Array<{ lessonId: number; questionId: number; uzbek: string; correctAnswers: string[] }>) => void;
  onBack: () => void;
}

export const LessonDetail: React.FC<LessonDetailProps> = ({
  lesson,
  progress,
  onUpdateScore,
  onSaveExam,
  onAddToRetry,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<LessonSectionTab>('overview');

  const tabs = [
    { id: 'overview' as LessonSectionTab, label: '1. Grammatika & Reja', icon: BookOpen },
    { id: 'vocab' as LessonSectionTab, label: `2. Lug'at (${lesson.vocabulary?.length || 0})`, icon: Volume2 },
    { id: 'sentence' as LessonSectionTab, label: `3. Gap Yozish (${lesson.sentences?.length || 0})`, icon: MessageSquareText },
    { id: 'worksheet' as LessonSectionTab, label: `4. Worksheet (${lesson.worksheet?.length || 0})`, icon: FileSpreadsheet },
    { id: 'exam' as LessonSectionTab, label: '5. Imtihon', icon: Award },
  ];

  const vocabDone = (progress?.vocabScore || 0) > 0;
  const sentenceDone = (progress?.sentenceScore || 0) > 0;
  const worksheetDone = (progress?.worksheetScore || 0) > 0;
  const examDone = (progress?.examScore || 0) > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="space-y-4 border-b border-slate-800/80 pb-5">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Darslar ro'yxatiga qaytish
        </button>

        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 font-mono tracking-wider">
            DARS #{String(lesson.id).padStart(2, '0')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{lesson.title}</h1>
          <p className="text-sm text-slate-300 leading-relaxed">{lesson.description}</p>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1 scrollbar-none">
          {tabs.map(t => {
            const Icon = t.icon;
            const isActive = activeTab === t.id || (activeTab === 'vocab_practice' && t.id === 'vocab');
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-400/50'
                    : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Overview & Guided Learning Steps */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Progress Overview Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="text-center py-4 space-y-1 bg-slate-900/80">
              <span className="text-[11px] text-slate-400 font-semibold block">Lug'at balli</span>
              <p className="text-2xl font-black text-indigo-400">{progress?.vocabScore || 0}%</p>
            </Card>
            <Card className="text-center py-4 space-y-1 bg-slate-900/80">
              <span className="text-[11px] text-slate-400 font-semibold block">Gap Yozish balli</span>
              <p className="text-2xl font-black text-purple-400">{progress?.sentenceScore || 0}%</p>
            </Card>
            <Card className="text-center py-4 space-y-1 bg-slate-900/80">
              <span className="text-[11px] text-slate-400 font-semibold block">Worksheet balli</span>
              <p className="text-2xl font-black text-emerald-400">{progress?.worksheetScore || 0}%</p>
            </Card>
            <Card className="text-center py-4 space-y-1 bg-slate-900/80">
              <span className="text-[11px] text-slate-400 font-semibold block">Imtihon balli</span>
              <p className="text-2xl font-black text-amber-400">{progress?.examScore || 0}%</p>
            </Card>
          </div>

          {/* Grammar Notes / Rules */}
          {lesson.grammarNotes && lesson.grammarNotes.length > 0 && (
            <Card className="space-y-3 border-indigo-500/30 bg-indigo-950/20 p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-indigo-200">Dars Qoidalari & Grammatika</h3>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed pl-1">
                {lesson.grammarNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-indigo-400 font-bold">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Guided Step-by-Step Learning Roadmap */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white tracking-tight">
                Darsni Bosqichma-Bosqich O'rganing:
              </h3>
              <span className="text-xs text-slate-400 font-medium">Ketma-ketlikka amal qiling</span>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              {/* Step 1: Lug'at */}
              <div
                onClick={() => setActiveTab('vocab')}
                className="group relative p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-base shrink-0">
                    1
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                        Lug'at Boyligi ({lesson.vocabulary?.length || 0} so'z)
                      </h4>
                      {vocabDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Yangi so'zlar, audio talaffuz va o'zbekcha ma'nolarini yodlang.
                    </p>
                  </div>
                </div>

                <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Lug'atga o'tish
                </Button>
              </div>

              {/* Step 2: Gap Yozish (MAIN) */}
              <div
                onClick={() => setActiveTab('sentence')}
                className="group relative p-5 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-900 border-2 border-indigo-500/40 hover:border-indigo-400 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-indigo-950/30"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 border border-indigo-400 flex items-center justify-center text-white font-black text-base shrink-0 shadow-md">
                    2
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-wider">
                        ASOSIY MASHQ
                      </span>
                      {sentenceDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <h4 className="text-base font-extrabold text-white group-hover:text-indigo-200 transition-colors mt-1">
                      Gap Yozish Praktikasi ({lesson.sentences?.length || 0} gap)
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      O'zbekcha iboralarni ingliz tilida noldan yozish va shakllantirish.
                    </p>
                  </div>
                </div>

                <Button variant="primary" size="sm" rightIcon={<Play className="w-4 h-4 fill-current" />}>
                  Gap Yozishni Boshlash
                </Button>
              </div>

              {/* Step 3: Worksheet */}
              <div
                onClick={() => setActiveTab('worksheet')}
                className="group relative p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-black text-base shrink-0">
                    3
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                        Worksheet Mashqlari ({lesson.worksheet?.length || 0} ta)
                      </h4>
                      {worksheetDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Kitobdagi bo'shliq to'ldirish va ko'p variantli mashqlarni ketma-ket bajaring.
                    </p>
                  </div>
                </div>

                <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Worksheetni Boshlash
                </Button>
              </div>

              {/* Step 4: Imtihon */}
              <div
                onClick={() => setActiveTab('exam')}
                className="group relative p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/50 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-black text-base shrink-0">
                    4
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
                        Yozma Imtihon Sinovi
                      </h4>
                      {examDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Vaqtli va avtomatik baholanadigan darslik imtihon simulyatsiyasi.
                    </p>
                  </div>
                </div>

                <Button variant="secondary" size="sm" rightIcon={<Award className="w-4 h-4" />}>
                  Imtihonga Kirish
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Vocabulary */}
      {activeTab === 'vocab' && (
        <div className="space-y-6">
          <VocabularyList
            items={lesson.vocabulary || []}
            onStartPractice={() => setActiveTab('vocab_practice')}
          />

          {/* Next Step Banner */}
          <Card className="bg-indigo-950/30 border-indigo-500/30 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-wider block">KEYINGI BOSQICH</span>
              <h4 className="text-base font-bold text-white">So'zlarni takrorladingizmi? Gap yozish mashqini boshlang!</h4>
            </div>
            <Button
              variant="primary"
              onClick={() => setActiveTab('sentence')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Gap Yozishga O'tish
            </Button>
          </Card>
        </div>
      )}

      {activeTab === 'vocab_practice' && (
        <VocabularyPractice
          items={lesson.vocabulary || []}
          onComplete={score => {
            onUpdateScore('vocab', score);
          }}
          onBack={() => setActiveTab('vocab')}
        />
      )}

      {/* Tab 3: Sentence Practice */}
      {activeTab === 'sentence' && (
        <SentencePractice
          questions={lesson.sentences || []}
          lessonTitle={lesson.title}
          onComplete={(score, incorrectItems) => {
            onUpdateScore('sentence', score);
            if (incorrectItems.length > 0) {
              onAddToRetry(
                incorrectItems.map(item => ({
                  lessonId: lesson.id,
                  questionId: item.questionId,
                  uzbek: item.uzbek,
                  correctAnswers: [item.correctAnswer],
                }))
              );
            }
          }}
          onBack={() => setActiveTab('overview')}
        />
      )}

      {/* Tab 4: Worksheet */}
      {activeTab === 'worksheet' && (
        <WorksheetRenderer
          questions={lesson.worksheet || []}
          lessonTitle={lesson.title}
          onComplete={score => {
            onUpdateScore('worksheet', score);
          }}
          onBack={() => setActiveTab('overview')}
        />
      )}

      {/* Tab 5: Exam */}
      {activeTab === 'exam' && (
        <ExamScreen
          questions={lesson.sentences || []}
          lessonId={lesson.id}
          examTitle={`${lesson.title} - Yozma Imtihoni`}
          onFinishExam={record => {
            onSaveExam(record);
            onUpdateScore('exam', record.scorePercentage);
          }}
          onBack={() => setActiveTab('overview')}
        />
      )}
    </div>
  );
};
