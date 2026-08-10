import React, { useState, useEffect } from 'react';
import type { WorksheetQuestion } from '../../types/lesson';
import { checkAnswer } from '../../utils/normalizeAnswer';

interface ChooseAnswerQuestionProps {
  question: WorksheetQuestion;
  onEvaluate: (isCorrect: boolean, selectedOption: string) => void;
  disabled?: boolean;
}

export const ChooseAnswerQuestion: React.FC<ChooseAnswerQuestionProps> = ({
  question,
  onEvaluate,
  disabled = false,
}) => {
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [question.id]);

  const handleSelect = (option: string) => {
    if (disabled) return;
    setSelected(option);
    const result = checkAnswer(option, question.answers);
    onEvaluate(result.isCorrect, option);
  };

  return (
    <div className="space-y-4">
      {question.question && (
        <p className="text-base sm:text-lg font-semibold text-slate-100">{question.question}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(question.options || []).map((option, idx) => {
          const isSelected = selected === option;
          return (
            <button
              key={idx}
              onClick={() => handleSelect(option)}
              disabled={disabled}
              className={`p-4 rounded-xl border text-left font-medium transition-all cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/50 shadow-md'
                  : 'bg-slate-900/80 border-slate-700/80 hover:border-slate-600 text-slate-200'
              }`}
            >
              <span className="text-slate-500 font-mono text-xs mr-2">
                {String.fromCharCode(65 + idx)}.
              </span>
              <span className="font-bold">{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
