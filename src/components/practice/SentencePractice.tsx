import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle2, XCircle, ArrowRight, ChevronLeft, RotateCcw, Volume2, Sparkles, BookOpen } from 'lucide-react';
import type { SentenceQuestion } from '../../types/lesson';
import { checkAnswer } from '../../utils/normalizeAnswer';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface SentencePracticeProps {
  questions: SentenceQuestion[];
  lessonTitle?: string;
  onComplete: (score: number, incorrectItems: Array<{ questionId: number; uzbek: string; studentAnswer: string; correctAnswer: string }>) => void;
  onBack?: () => void;
}

export const SentencePractice: React.FC<SentencePracticeProps> = ({
  questions,
  lessonTitle,
  onComplete,
  onBack,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputSentence, setInputSentence] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [matchedCanonical, setMatchedCanonical] = useState('');
  const [scoreCount, setScoreCount] = useState(0);
  const [incorrectList, setIncorrectList] = useState<
    Array<{ questionId: number; uzbek: string; studentAnswer: string; correctAnswer: string }>
  >([]);
  const [isSessionFinished, setIsSessionFinished] = useState(false);
  const [reviewingMistakes, setReviewingMistakes] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (!isSubmitted && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [currentIndex, isSubmitted]);

  const handleSubmit = () => {
    if (!inputSentence.trim() || isSubmitted) return;

    const result = checkAnswer(inputSentence, currentQuestion.answers);
    setIsCorrect(result.isCorrect);
    setMatchedCanonical(result.matchedAnswer || currentQuestion.answers[0]);
    setIsSubmitted(true);

    if (result.isCorrect) {
      setScoreCount(prev => prev + 1);
      speakEnglish(result.matchedAnswer || currentQuestion.answers[0]);
    } else {
      setIncorrectList(prev => [
        ...prev,
        {
          questionId: currentQuestion.id,
          uzbek: currentQuestion.uzbek,
          studentAnswer: inputSentence.trim(),
          correctAnswer: currentQuestion.answers[0],
        },
      ]);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setInputSentence('');
      setIsSubmitted(false);
    } else {
      setIsSessionFinished(true);
      const finalScore = Math.round(((scoreCount + (isCorrect ? 1 : 0)) / questions.length) * 100);
      onComplete(finalScore, incorrectList);
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setInputSentence('');
      setIsSubmitted(false);
    }
  };

  if (!currentQuestion || isSessionFinished) {
    const finalScore = Math.round((scoreCount / questions.length) * 100);

    return (
      <div className="max-w-2xl mx-auto flex flex-col gap-6 animate-in fade-in duration-300">
        <Card className="text-center py-10 flex flex-col items-center gap-6">
          <div className="w-20 h-20 rounded-3xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-4xl shadow-xl">
            🏆
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-extrabold text-white">Natijangiz</h2>
            {lessonTitle && <p className="text-sm text-slate-400">{lessonTitle}</p>}
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl w-full max-w-sm flex items-center justify-around">
            <div className="text-center">
              <span className="text-4xl font-extrabold text-indigo-400">{finalScore}%</span>
              <p className="text-xs text-slate-400 font-medium mt-1">Natija</p>
            </div>
            <div className="h-12 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-3xl font-bold text-emerald-400">{scoreCount}</span>
              <p className="text-xs text-slate-400 font-medium mt-1">To'g'ri</p>
            </div>
            <div className="h-12 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-3xl font-bold text-rose-400">{questions.length - scoreCount}</span>
              <p className="text-xs text-slate-400 font-medium mt-1">Noto'g'ri</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
            {incorrectList.length > 0 && (
              <Button
                variant="outline"
                fullWidth
                onClick={() => setReviewingMistakes(!reviewingMistakes)}
                leftIcon={<BookOpen className="w-4 h-4" />}
              >
                {reviewingMistakes ? "Tahlilni yopish" : "Xatolarni ko'rish"}
              </Button>
            )}
            <Button
              variant="secondary"
              fullWidth
              onClick={() => {
                setCurrentIndex(0);
                setScoreCount(0);
                setInputSentence('');
                setIsSubmitted(false);
                setIncorrectList([]);
                setIsSessionFinished(false);
                setReviewingMistakes(false);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Qayta ishlash
            </Button>
          </div>
        </Card>

        {reviewingMistakes && incorrectList.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-400" />
              <span>Xatolaringiz tahlili ({incorrectList.length} ta)</span>
            </h3>
            {incorrectList.map((item, idx) => (
              <Card key={idx} className="space-y-3 border-rose-500/20 bg-slate-900/60">
                <p className="text-sm font-semibold text-slate-300">
                  <span className="text-indigo-400">{idx + 1}. </span>
                  {item.uzbek}
                </p>
                <div className="text-xs space-y-1.5 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-slate-500 block">Sizning javobingiz:</span>
                    <span className="text-rose-400 line-through font-medium">{item.studentAnswer || '(Bo\'sh)'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">To'g'ri javob:</span>
                    <span className="text-emerald-400 font-bold">{item.correctAnswer}</span>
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
      {/* Top Header / Navigation Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            ✕ Chiqish
          </button>
          {currentIndex > 0 && (
            <button
              onClick={handlePrevQuestion}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-lg border border-indigo-500/20 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Oldingi
            </button>
          )}
        </div>

        <div className="flex-1 max-w-xs">
          <ProgressBar progress={progressPercent} color="indigo" size="md" />
        </div>

        <span className="text-xs font-extrabold text-slate-300 font-mono">
          {currentIndex + 1} / {questions.length}
        </span>
      </div>

      {/* Uzbek Sentence Prompt Card */}
      <Card className="space-y-3 bg-slate-900/90 border-slate-800/90 py-6 px-6 sm:px-8">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Ingliz tiliga tarjima qiling
          </span>
          {currentQuestion.hint && (
            <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              Yordam: {currentQuestion.hint}
            </span>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-relaxed tracking-tight">
          {currentQuestion.uzbek}
        </h2>
      </Card>

      {/* Answer Writing Input Area */}
      <div className="space-y-4">
        <Textarea
          ref={textareaRef}
          placeholder="Inglizcha gapni yozing..."
          value={inputSentence}
          onChange={e => setInputSentence(e.target.value)}
          disabled={isSubmitted}
          onEnterSubmit={handleSubmit}
          className="min-h-[110px] text-lg font-medium tracking-wide shadow-inner"
        />

        {!isSubmitted ? (
          <div className="flex gap-3">
            {currentIndex > 0 && (
              <Button
                variant="secondary"
                size="lg"
                onClick={handlePrevQuestion}
                leftIcon={<ChevronLeft className="w-5 h-5" />}
              >
                Oldingi
              </Button>
            )}
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleSubmit}
              disabled={!inputSentence.trim()}
            >
              Tekshirish
            </Button>
          </div>
        ) : null}
      </div>

      {/* Answer Feedback Panel */}
      {isSubmitted && (
        <div
          className={`p-6 rounded-2xl border flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-200 ${
            isCorrect
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/50 border-rose-500/40 text-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-400 flex-shrink-0" />
              ) : (
                <XCircle className="w-8 h-8 text-rose-400 flex-shrink-0" />
              )}
              <div>
                <h3 className="text-xl font-extrabold">
                  {isCorrect ? "To'g'ri! ✓" : 'Noto\'g\'ri ✗'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isCorrect ? 'Barakalla! Grammatika to\'g\'ri.' : 'Grammatikada xatolik bor.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => speakEnglish(matchedCanonical || currentQuestion.answers[0])}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
              title="Talaffuzni eshitish"
            >
              <Volume2 className="w-5 h-5 text-indigo-400" />
            </button>
          </div>

          {!isCorrect ? (
            <div className="space-y-3 text-sm bg-slate-950/80 p-4 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-400 text-xs font-medium block">Sizning javobingiz:</span>
                <span className="line-through text-rose-400 font-medium text-base">{inputSentence}</span>
              </div>
              <div>
                <span className="text-slate-400 text-xs font-medium block">To'g'ri javob:</span>
                <span className="text-emerald-400 font-bold text-base block">{currentQuestion.answers[0]}</span>
                {currentQuestion.answers.length > 1 && (
                  <span className="text-xs text-slate-400 mt-1 block">
                    Boshqa to'g me'yorlar: {currentQuestion.answers.slice(1).join(' / ')}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="text-sm bg-slate-950/50 p-3 rounded-xl border border-slate-800 text-emerald-300 font-medium">
              "{matchedCanonical}"
            </div>
          )}

          <div className="flex gap-3">
            {currentIndex > 0 && (
              <Button
                variant="secondary"
                size="lg"
                onClick={handlePrevQuestion}
                leftIcon={<ChevronLeft className="w-5 h-5" />}
              >
                Oldingi
              </Button>
            )}
            <Button
              variant={isCorrect ? 'success' : 'primary'}
              size="lg"
              fullWidth
              onClick={handleNextQuestion}
              rightIcon={<ArrowRight className="w-5 h-5" />}
            >
              Keyingi savol
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
