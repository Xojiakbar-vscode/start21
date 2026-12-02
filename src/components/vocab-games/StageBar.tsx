import React from 'react';
import { Check } from 'lucide-react';
import type { AppMessages } from '../../utils/i18n';
import { getStageDirection, TOTAL_STAGES } from '../../utils/vocabGameUtils';

interface StageBarProps {
  currentStage: number;
  completedStages: number[];
  onSelectStage: (stage: number) => void;
  msg: AppMessages;
}

export const StageBar: React.FC<StageBarProps> = ({
  currentStage,
  completedStages,
  onSelectStage,
  msg,
}) => {
  const completedSet = new Set(completedStages);
  const dir = getStageDirection(currentStage);

  return (
    <div className="bg-[#053742]/90 border border-[#d4ff00]/20 rounded-2xl p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-black text-[#d4ff00]">
          {msg.stageBadge(currentStage, TOTAL_STAGES)}
        </span>
        <span className="text-[11px] font-bold text-slate-300">
          {dir === 'en-to-tr' ? msg.stagesEnToTr : msg.stagesTrToEn}
        </span>
      </div>

      <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
        {Array.from({ length: TOTAL_STAGES }, (_, i) => i + 1).map(stage => {
          const isCurrent = stage === currentStage;
          const isDone = completedSet.has(stage);
          const isSecondHalf = stage === 6;

          return (
            <button
              key={stage}
              type="button"
              onClick={() => onSelectStage(stage)}
              title={stage <= 5 ? msg.stagesEnToTr : msg.stagesTrToEn}
              className={`h-8 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center border ${
                isCurrent
                  ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00] shadow-md shadow-[#d4ff00]/20 scale-[1.03]'
                  : isDone
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-[#032b35] text-slate-400 border-slate-700/80 hover:text-white hover:border-[#d4ff00]/40'
              } ${isSecondHalf ? 'ring-1 ring-inset ring-sky-400/25' : ''}`}
            >
              {isDone && !isCurrent ? <Check className="w-3.5 h-3.5" /> : stage}
            </button>
          );
        })}
      </div>
    </div>
  );
};
