import React, { useState, useEffect, useRef } from 'react';
import { Clock, ArrowRight, ArrowLeft, XCircle, Award } from 'lucide-react';
import type { SentenceQuestion } from '../../types/lesson';
import { checkAnswer } from '../../utils/normalizeAnswer';
import type { ExamResultRecord } from '../../types/progress';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface ExamScreenProps {
  questions: SentenceQuestion[];
  lessonId?: number;
  examTitle?: string;
  onFinishExam: (record: ExamResultRecord) => void;
  onBack?: () => void;
}

export const ExamScreen: React.FC<ExamScreenProps> = ({
  questions,
  lessonId,
  examTitle = 'Yozma Imtihon',
  onFinishExam,
  onBack,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [studentAnswers, setStudentAnswers] = useState<Record<number, string>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(questions.length * 60); // 1 min per question
  const [timerActive, setTimerActive] = useState(true);
  const [isExamFinished, setIsExamFinished] = useState(false);
  const [examResult, setExamResult] = useState<ExamResultRecord | null>(null);
  const [retryMode, setRetryMode] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const currentQ = questions[currentIndex];

  // Timer countdown
  useEffect(() => {
    if (!timerActive || isExamFinished) return;
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerActive, isExamFinished]);

  useEffect(() => {
    if (!isExamFinished && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [currentIndex, isExamFinished]);

  const handleAnswerChange = (text: string) => {
    setStudentAnswers(prev => ({
      ...prev,
      [currentQ.id]: text,
    }));
  };

  const handleFinalSubmit = () => {
    setTimerActive(false);
    let correctCount = 0;
    const incorrectItems: ExamResultRecord['incorrectItems'] = [];

    questions.forEach(q => {
      const studentInput = studentAnswers[q.id] || '';
      const evalRes = checkAnswer(studentInput, q.answers);
      if (evalRes.isCorrect) {
        correctCount += 1;
      } else {
        incorrectItems.push({
          questionId: q.id,
          uzbek: q.uzbek,
          studentAnswer: studentInput.trim(),
          correctAnswer: q.answers[0],
        });
      }
    });

    const scorePercentage = Math.round((correctCount / questions.length) * 100);

    const record: ExamResultRecord = {
      id: 'exam_' + Date.now(),
      timestamp: new Date().toISOString(),
      lessonId,
      totalQuestions: questions.length,
      correctCount,
      scorePercentage,
      incorrectItems,
    };

    setExamResult(record);
    setIsExamFinished(true);
    onFinishExam(record);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Render Exam Results Summary Screen
  if (isExamFinished && examResult) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
        <Card className="text-center py-8 space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-4xl mx-auto shadow-xl">
            <Award className="w-10 h-10 text-indigo-400" />
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Imtihon Natijasi</h2>
            <p className="text-xs text-slate-400 mt-1">{examTitle}</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl max-w-sm mx-auto flex items-center justify-around">
            <div className="text-center">
              <span className="text-4xl font-extrabold text-indigo-400">{examResult.scorePercentage}%</span>
              <p className="text-xs text-slate-400 font-medium mt-1">Natija</p>
            </div>
            <div className="h-12 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-3xl font-bold text-emerald-400">{examResult.correctCount}</span>
              <p className="text-xs text-slate-400 font-medium mt-1">To'g'ri</p>
            </div>
            <div className="h-12 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-3xl font-bold text-rose-400">{examResult.incorrectItems.length}</span>
              <p className="text-xs text-slate-400 font-medium mt-1">Noto'g'ri</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto">
            {examResult.incorrectItems.length > 0 && (
              <Button
                variant="outline"
                fullWidth
                onClick={() => setRetryMode(!retryMode)}
              >
                {retryMode ? "Tahlilni yopish" : "Xatolarni ko'rish"}
              </Button>
            )}
            {onBack && (
              <Button variant="primary" fullWidth onClick={onBack}>
                Tugallash
              </Button>
            )}
          </div>
        </Card>

        {/* Incorrect items breakdown */}
        {retryMode && examResult.incorrectItems.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-400" />
              <span>Xatolar tahlili ({examResult.incorrectItems.length} ta)</span>
            </h3>

            {examResult.incorrectItems.map((item, idx) => (
              <Card key={idx} className="space-y-2 border-rose-500/20 bg-slate-900/60">
                <p className="text-sm font-semibold text-slate-200">
                  <span className="text-indigo-400">{idx + 1}. </span>
                  {item.uzbek}
                </p>
                <div className="text-xs space-y-1.5 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-slate-500 block">Sizning javobingiz:</span>
                    <span className="text-rose-400 line-through font-medium">{item.studentAnswer || '(Bo\'sh)'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">To'g'ri javob:</span>
                    <span className="text-emerald-400 font-bold text-sm">{item.correctAnswer}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* Top Exam Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-indigo-400">{examTitle}</span>
        </div>

        {/* Timer Badge */}
        <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700 text-xs font-mono font-bold text-amber-300">
          <Clock className="w-3.5 h-3.5" />
          <span>{formatTime(secondsLeft)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex-1">
          <ProgressBar progress={progressPercent} color="indigo" size="md" />
        </div>
        <span className="text-xs font-extrabold text-slate-300 font-mono whitespace-nowrap">
          {currentIndex + 1} / {questions.length}
        </span>
      </div>

      {/* Question Card */}
      <Card className="space-y-3 py-6 px-6 sm:px-8">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Imtihon savoli #{currentIndex + 1}
        </span>
        <h2 className="text-2xl font-extrabold text-white leading-relaxed">
          {currentQ.uzbek}
        </h2>
      </Card>

      {/* Input */}
      <Textarea
        ref={textareaRef}
        placeholder="Inglizcha tarjimasini yozing..."
        value={studentAnswers[currentQ.id] || ''}
        onChange={e => handleAnswerChange(e.target.value)}
        className="min-h-[120px] text-lg font-medium"
      />

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <Button
          variant="secondary"
          onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Oldingisi
        </Button>

        {currentIndex + 1 < questions.length ? (
          <Button
            variant="primary"
            onClick={() => setCurrentIndex(prev => prev + 1)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Keyingisi
          </Button>
        ) : (
          <Button variant="success" size="lg" onClick={handleFinalSubmit}>
            Imtihonni topshirish
          </Button>
        )}
      </div>
    </div>
  );
};
