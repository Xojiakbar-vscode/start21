import { useState } from 'react';
import { useProgress } from './hooks/useProgress';
import { useLesson } from './hooks/useLesson';
import { AppLayout } from './components/layout/AppLayout';
import type { NavigationTab } from './components/layout/BottomNavigation';
import { Home } from './pages/Home';
import { Lessons } from './pages/Lessons';
import { LessonDetail } from './pages/LessonDetail';
import { PracticePage } from './pages/PracticePage';
import { ProgressPage } from './pages/ProgressPage';
import { VocabGamesPage } from './pages/VocabGamesPage';
import { ExamScreen } from './components/exam/ExamScreen';
import { Card } from './components/ui/Card';
import { Button } from './components/ui/Button';
import type { SentenceQuestion } from './types/lesson';

export function App() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('home');
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [activeVocabUnitId, setActiveVocabUnitId] = useState<number | undefined>(undefined);
  const [inGlobalExam, setInGlobalExam] = useState<boolean>(false);

  const {
    progress,
    getLessonProgress,
    updateLessonSectionScore,
    saveExamResult,
    addToRetryQueue,
    removeFromRetryQueue,
    clearAllProgress,
  } = useProgress();

  const { lesson, loading, error, allLessonsMeta } = useLesson(activeLessonId || undefined);

  const handleOpenLesson = (lessonId: number) => {
    setActiveLessonId(lessonId);
    setInGlobalExam(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: NavigationTab) => {
    setCurrentTab(tab);
    setActiveLessonId(null);
    setActiveVocabUnitId(undefined);
    setInGlobalExam(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVocabUnit = (unitId?: number) => {
    setActiveVocabUnitId(unitId);
    setActiveLessonId(null);
    setInGlobalExam(false);
    setCurrentTab('vocab_games');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Compile full global exam questions from loaded metadata/seeds
  const getGlobalExamQuestions = (): SentenceQuestion[] => {
    return [
      { id: 201, uzbek: "Mening ismim Ali.", answers: ["My name is Ali.", "My name is Ali"] },
      { id: 202, uzbek: "Uning onasi o‘qituvchi.", answers: ["Her mother is a teacher.", "His mother is a teacher."] },
      { id: 203, uzbek: "Bu mening kitobim.", answers: ["This is my book.", "This is my book"] },
      { id: 204, uzbek: "Ana u uning (o'g'il bola) mashinasi.", answers: ["That is his car.", "That's his car."] },
      { id: 205, uzbek: "Bular bizning kalitlarimiz.", answers: ["These are our keys."] },
      { id: 206, uzbek: "Bugun havo juda yaxshi.", answers: ["The weather is very good today.", "The weather is very nice today."] },
      { id: 207, uzbek: "Stol ustida kitob bor.", answers: ["There is a book on the table.", "There's a book on the table."] },
      { id: 208, uzbek: "U har kuni ingliz tilini o'rganadi.", answers: ["He learns English every day.", "He studies English every day."] },
      { id: 209, uzbek: "Biz hozir dars tayyorlayapmiz.", answers: ["We are studying right now.", "We are doing homework now."] },
      { id: 210, uzbek: "U kecha kutubxonada edi.", answers: ["He was in the library yesterday.", "She was at the library yesterday."] },
    ];
  };

  return (
    <AppLayout
      currentTab={currentTab}
      onSelectTab={handleSelectTab}
      streakDays={progress.streakDays}
      onBack={activeLessonId || inGlobalExam ? () => { setActiveLessonId(null); setInGlobalExam(false); } : undefined}
      title={activeLessonId && lesson ? lesson.title : inGlobalExam ? "Imtihon Simulyatsiyasi" : undefined}
      hideNav={inGlobalExam}
    >
      {/* Global Exam Mode */}
      {inGlobalExam ? (
        <ExamScreen
          questions={getGlobalExamQuestions()}
          examTitle="Boshlang'ich va O'rta Daraja Yozma Imtihoni"
          onFinishExam={record => {
            saveExamResult(record);
          }}
          onBack={() => setInGlobalExam(false)}
        />
      ) : activeLessonId ? (
        /* Single Lesson View */
        loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-indigo-300">Dars ma'lumotlari yuklanmoqda...</p>
          </div>
        ) : error ? (
          <Card className="text-center py-10 max-w-md mx-auto space-y-4">
            <p className="text-rose-400 font-semibold">{error}</p>
            <Button variant="primary" onClick={() => setActiveLessonId(null)}>
              Orqaga qaytish
            </Button>
          </Card>
        ) : lesson ? (
          <LessonDetail
            lesson={lesson}
            progress={getLessonProgress(lesson.id)}
            onUpdateScore={(section, score) => updateLessonSectionScore(lesson.id, section, score)}
            onSaveExam={saveExamResult}
            onAddToRetry={addToRetryQueue}
            onBack={() => setActiveLessonId(null)}
          />
        ) : null
      ) : (
        /* Main Tab Views */
        <>
          {currentTab === 'home' && (
            <Home
              lessonsMeta={allLessonsMeta}
              progress={progress}
              onOpenLesson={handleOpenLesson}
              onOpenVocabUnit={handleOpenVocabUnit}
              onNavigateTab={handleSelectTab}
              onStartGlobalExam={() => setInGlobalExam(true)}
            />
          )}

          {currentTab === 'vocab_games' && (
            <VocabGamesPage key={activeVocabUnitId ?? 'all'} initialUnitId={activeVocabUnitId} />
          )}

          {currentTab === 'lessons' && (
            <Lessons
              lessonsMeta={allLessonsMeta}
              progress={progress}
              onOpenLesson={handleOpenLesson}
            />
          )}

          {currentTab === 'practice' && (
            <PracticePage
              onCompletePractice={_score => {
                // handle practice completion
              }}
              onNavigateHome={() => setCurrentTab('home')}
            />
          )}

          {currentTab === 'progress' && (
            <ProgressPage
              progress={progress}
              onClearProgress={clearAllProgress}
              onRemoveFromRetry={removeFromRetryQueue}
            />
          )}
        </>
      )}
    </AppLayout>
  );
}

export default App;
