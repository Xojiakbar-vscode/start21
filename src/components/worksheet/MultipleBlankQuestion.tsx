import React, { useState, useEffect } from 'react';
import type { WorksheetQuestion } from '../../types/lesson';
import { checkMultipleBlanks } from '../../utils/normalizeAnswer';

interface MultipleBlankQuestionProps {
  question: WorksheetQuestion;
  onEvaluate: (isCorrect: boolean, studentAnswers: string[]) => void;
  disabled?: boolean;
}

export const MultipleBlankQuestion: React.FC<MultipleBlankQuestionProps> = ({
  question,
  onEvaluate,
  disabled = false,
}) => {
  const parts = (question.question || '').split('_____');
  const expectedCount = question.answers.length;

  const [inputs, setInputs] = useState<string[]>(Array(expectedCount).fill(''));

  useEffect(() => {
    setInputs(Array(expectedCount).fill(''));
  }, [question.id, expectedCount]);

  const handleInputChange = (idx: number, text: string) => {
    const updated = [...inputs];
    updated[idx] = text;
    setInputs(updated);

    const evalResult = checkMultipleBlanks(updated, question.answers);
    onEvaluate(evalResult.isOverallCorrect, updated);
  };

  return (
    <div className="space-y-3">
      <div className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed flex flex-wrap items-center gap-2">
        {parts.map((part, idx) => (
          <React.Fragment key={idx}>
            <span>{part}</span>
            {idx < parts.length - 1 && (
              <input
                type="text"
                value={inputs[idx] || ''}
                onChange={e => handleInputChange(idx, e.target.value)}
                disabled={disabled}
                placeholder={`bo'shliq ${idx + 1}...`}
                className="bg-slate-900 border border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 rounded-xl px-3 py-2 text-indigo-300 font-bold text-base outline-none min-w-[120px] inline-block shadow-inner"
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
