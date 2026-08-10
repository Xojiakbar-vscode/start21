import React, { useState } from 'react';
import type { SentenceQuestion } from '../types/lesson';
import { SentencePractice } from '../components/practice/SentencePractice';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

interface PracticePageProps {
  onCompletePractice: (score: number) => void;
  onNavigateHome: () => void;
}

// Global practice pool compiled from core syllabus sentences
const defaultPracticePool: SentenceQuestion[] = [
  { id: 101, uzbek: "Mening ismim Ali.", answers: ["My name is Ali.", "My name is Ali"] },
  { id: 102, uzbek: "Uning onasi o‘qituvchi.", answers: ["Her mother is a teacher.", "His mother is a teacher."] },
  { id: 103, uzbek: "Bu mening kitobim.", answers: ["This is my book.", "This is my book"] },
  { id: 104, uzbek: "Bizning uyimiz katta.", answers: ["Our house is big.", "Our home is big."] },
  { id: 105, uzbek: "Sening telefoning qayerda?", answers: ["Where is your phone?", "Where's your phone?"] },
  { id: 106, uzbek: "Bugun havo juda yaxshi.", answers: ["The weather is very good today.", "The weather is very nice today."] },
  { id: 107, uzbek: "Stol ustida kitob bor.", answers: ["There is a book on the table.", "There's a book on the table."] },
  { id: 108, uzbek: "U har kuni ingliz tilini o'rganadi.", answers: ["He learns English every day.", "He studies English every day."] },
  { id: 109, uzbek: "Biz hozir dars tayyorlayapmiz.", answers: ["We are studying right now.", "We are doing homework now."] },
  { id: 110, uzbek: "Bu bino bizning ofisimiz.", answers: ["This building is our office.", "This is our office building."] },
];

export const PracticePage: React.FC<PracticePageProps> = ({
  onCompletePractice,
  onNavigateHome,
}) => {
  const [isStarted, setIsStarted] = useState(false);

  if (!isStarted) {
    return (
      <div className="max-w-xl mx-auto space-y-6 animate-in fade-in duration-300">
        <Card className="text-center py-10 space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-4xl mx-auto shadow-xl">
            ✍️
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Gap Yozish Praktikasi</h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              O'zbekcha gap beriladi, siz ingliz tilidagi to'g'ri shaklini yozasiz. Tizim grammatika va so'zlarni avtomatik tekshiradi.
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl max-w-xs mx-auto text-xs text-slate-300 space-y-1 font-medium">
            <p>• Jami gaplar: {defaultPracticePool.length} ta</p>
            <p>• Harflar va tinish belgilar me'yorlanadi</p>
            <p>• Talaffuz va xatolar tahlili mavjud</p>
          </div>

          <Button variant="primary" size="lg" fullWidth onClick={() => setIsStarted(true)}>
            Praktikani Boshlash
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <SentencePractice
      questions={defaultPracticePool}
      lessonTitle="Umumiy Gap Yozish Praktikasi"
      onComplete={score => {
        onCompletePractice(score);
      }}
      onBack={onNavigateHome}
    />
  );
};
