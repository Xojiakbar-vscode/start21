import React, { useState } from 'react';
import { BookOpen, MessageSquareText, FileSpreadsheet, Award, Volume2, ArrowLeft } from 'lucide-react';
import type { LessonData } from '../types/lesson';
import type { LessonProgress, ExamResultRecord } from '../types/progress';
import { VocabularyList } from '../components/lesson/VocabularyList';
import { VocabularyPractice } from '../components/practice/VocabularyPractice';
import { SentencePractice } from '../components/practice/SentencePractice';
import { WorksheetRenderer } from '../components/worksheet/WorksheetRenderer';
import { ExamScreen } from '../components/exam/ExamScreen';
import { Card } from '../components/ui/Card';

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
    { id: 'overview' as LessonSectionTab, label: 'Umumiy', icon: BookOpen },
    { id: 'vocab' as LessonSectionTab, label: `Lug'at (${lesson.vocabulary?.length || 0})`, icon: Volume2 },
    { id: 'sentence' as LessonSectionTab, label: `Gap Yozish (${lesson.sentences?.length || 0})`, icon: MessageSquareText },
    { id: 'worksheet' as LessonSectionTab, label: `Worksheet (${lesson.worksheet?.length || 0})`, icon: FileSpreadsheet },
    { id: 'exam' as LessonSectionTab, label: 'Imtihon', icon: Award },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="space-y-4 border-b border-slate-800 pb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Darslar ro'yxatiga qaytish
        </button>

        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 font-mono">
            DARS #{String(lesson.id).padStart(2, '0')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{lesson.title}</h1>
          <p className="text-sm text-slate-300">{lesson.description}</p>
        </div>

        {/* Section Nav Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 scrollbar-none">
          {tabs.map(t => {
            const Icon = t.icon;
            const isActive = activeTab === t.id || (activeTab === 'vocab_practice' && t.id === 'vocab');
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Renderer */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick stats summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="text-center py-4 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Lug'at balli</span>
              <p className="text-2xl font-bold text-indigo-400">{progress?.vocabScore || 0}%</p>
            </Card>
            <Card className="text-center py-4 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Gap Yozish balli</span>
              <p className="text-2xl font-bold text-purple-400">{progress?.sentenceScore || 0}%</p>
            </Card>
            <Card className="text-center py-4 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Worksheet balli</span>
              <p className="text-2xl font-bold text-emerald-400">{progress?.worksheetScore || 0}%</p>
            </Card>
            <Card className="text-center py-4 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Imtihon balli</span>
              <p className="text-2xl font-bold text-amber-400">{progress?.examScore || 0}%</p>
            </Card>
          </div>

          {/* Grammar Notes / Rules */}
          {lesson.grammarNotes && lesson.grammarNotes.length > 0 && (
            <Card className="space-y-3 border-indigo-500/20 bg-slate-900/80">
              <h3 className="text-base font-bold text-indigo-300">Qoida va Grammatika:</h3>
              <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-300">
                {lesson.grammarNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </Card>
          )}

          {/* Direct Actions Grid */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-white">Mashqni boshlang:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card
                interactive
                onClick={() => setActiveTab('sentence')}
                className="space-y-2 border-indigo-500/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400">ENG MUHIM</span>
                  <MessageSquareText className="w-5 h-5 text-indigo-400" />
                </div>
                <h4 className="text-lg font-bold text-white">Gap Yozish Praktikasi</h4>
                <p className="text-xs text-slate-400">O'zbekcha iborani ingliz tilida noldan yozish mashqi.</p>
              </Card>

              <Card
                interactive
                onClick={() => setActiveTab('worksheet')}
                className="space-y-2 border-emerald-500/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400">MASHQLAR</span>
                  <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                </div>
                <h4 className="text-lg font-bold text-white">Worksheet Testi</h4>
                <p className="text-xs text-slate-400">Kitobdagi bo'shliq to'ldirish va tanlov mashqlari.</p>
              </Card>

              <Card
                interactive
                onClick={() => setActiveTab('exam')}
                className="space-y-2 border-purple-500/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-400">IMTIHON</span>
                  <Award className="w-5 h-5 text-purple-400" />
                </div>
                <h4 className="text-lg font-bold text-white">Yozma Imtihon</h4>
                <p className="text-xs text-slate-400">Vaqtli va avtomatik baholanadigan yozma simulyatsiya.</p>
              </Card>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vocab' && (
        <VocabularyList
          items={lesson.vocabulary || []}
          onStartPractice={() => setActiveTab('vocab_practice')}
        />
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
