import React, { useState, useEffect } from 'react';
import type { WorksheetQuestion } from '../../types/lesson';
import { checkAnswer } from '../../utils/normalizeAnswer';

interface FillBlankQuestionProps {
  question: WorksheetQuestion;
  onEvaluate: (isCorrect: boolean, studentAnswer: string) => void;
  disabled?: boolean;
}

export const FillBlankQuestion: React.FC<FillBlankQuestionProps> = ({
  question,
  onEvaluate,
  disabled = false,
}) => {
  const [val, setVal] = useState('');

  useEffect(() => {
    setVal('');
  }, [question.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setVal(text);
    const result = checkAnswer(text, question.answers);
    onEvaluate(result.isCorrect, text);
  };

  const parts = (question.question || '').split('_____');

  return (
    <div className="space-y-3">
      <div className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed flex flex-wrap items-center gap-2">
        {parts[0]}
        <input
          type="text"
          value={val}
          onChange={handleChange}
          disabled={disabled}
          placeholder="javob..."
          autoFocus
          className="bg-slate-900 border border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 rounded-xl px-3 py-2 text-indigo-300 font-bold text-base outline-none min-w-[130px] inline-block shadow-inner"
        />
        {parts[1]}
      </div>
    </div>
  );
};
