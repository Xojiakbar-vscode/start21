import React, { useState } from 'react';
import {
  Globe,
  ArrowLeftRight,
  Volume2,
  ListChecks,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import type { StudyDirection, VocabLang } from '../../types/vocabGame';
import type { AppMessages } from '../../utils/i18n';
import type { QuizLimitOption } from '../../utils/vocabGameUtils';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface SettingsViewProps {
  lang: VocabLang;
  direction: StudyDirection;
  autoSpeak: boolean;
  quizLimit: QuizLimitOption;
  msg: AppMessages;
  onChangeLang: (lang: VocabLang) => void;
  onChangeDirection: (dir: StudyDirection) => void;
  onChangeAutoSpeak: (enabled: boolean) => void;
  onChangeQuizLimit: (limit: QuizLimitOption) => void;
  onResetAllProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  lang,
  direction,
  autoSpeak,
  quizLimit,
  msg,
  onChangeLang,
  onChangeDirection,
  onChangeAutoSpeak,
  onChangeQuizLimit,
  onResetAllProgress,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleConfirmReset = () => {
    onResetAllProgress();
    setConfirmingReset(false);
    setResetSuccess(true);
    window.setTimeout(() => setResetSuccess(false), 3000);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-black text-white">{msg.settingsTitle}</h1>
        <p className="text-xs text-slate-300">{msg.settingsSubtitle}</p>
      </div>

      {/* 1. Language */}
      <Card className="bg-[#053742]/90 border-[#d4ff00]/20 space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
          <Globe className="w-4 h-4 text-[#d4ff00]" />
          <span>{msg.settingsLangLabel}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeLang('uz')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              lang === 'uz'
                ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                : 'bg-[#032b35] text-slate-200 border-slate-700 hover:border-[#d4ff00]/40'
            }`}
          >
            O‘zbekcha
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('ru')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              lang === 'ru'
                ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                : 'bg-[#032b35] text-slate-200 border-slate-700 hover:border-[#d4ff00]/40'
            }`}
          >
            Русский
          </button>
        </div>
      </Card>

      {/* 2. Translation Direction */}
      <Card className="bg-[#053742]/90 border-[#d4ff00]/20 space-y-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <ArrowLeftRight className="w-4 h-4 text-[#d4ff00]" />
            <span>{msg.settingsDirLabel}</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{msg.settingsDirHint}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeDirection('en-to-tr')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              direction === 'en-to-tr'
                ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                : 'bg-[#032b35] text-slate-200 border-slate-700 hover:border-[#d4ff00]/40'
            }`}
          >
            {msg.dirEnToTr}
          </button>
          <button
            type="button"
            onClick={() => onChangeDirection('tr-to-en')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              direction === 'tr-to-en'
                ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                : 'bg-[#032b35] text-slate-200 border-slate-700 hover:border-[#d4ff00]/40'
            }`}
          >
            {msg.dirTrToEn}
          </button>
        </div>
      </Card>

      {/* 3. Auto-speak toggle */}
      <Card className="bg-[#053742]/90 border-[#d4ff00]/20 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <Volume2 className="w-4 h-4 text-[#d4ff00]" />
            <span>{msg.settingsAutoVoiceLabel}</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{msg.settingsAutoVoiceHint}</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={autoSpeak}
          onClick={() => onChangeAutoSpeak(!autoSpeak)}
          className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
            autoSpeak ? 'bg-[#d4ff00]' : 'bg-slate-700'
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-5 h-5 rounded-full transition-transform ${
              autoSpeak ? 'translate-x-5 bg-[#032b35]' : 'translate-x-0 bg-slate-200'
            }`}
          />
        </button>
      </Card>

      {/* 4. Quiz question count */}
      <Card className="bg-[#053742]/90 border-[#d4ff00]/20 space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
          <ListChecks className="w-4 h-4 text-[#d4ff00]" />
          <span>{msg.settingsQuizLimitLabel}</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {([10, 20, 0] as QuizLimitOption[]).map(val => {
            const active = quizLimit === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => onChangeQuizLimit(val)}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#d4ff00] text-[#032b35] border-[#d4ff00]'
                    : 'bg-[#032b35] text-slate-200 border-slate-700 hover:border-[#d4ff00]/40'
                }`}
              >
                {val === 0 ? msg.settingsQuizLimitAll : val}
              </button>
            );
          })}
        </div>
      </Card>

      {/* 5. Reset Progress */}
      <Card className="bg-[#053742]/90 border-rose-500/20 space-y-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <Trash2 className="w-4 h-4 text-rose-400" />
            <span>{msg.settingsResetTitle}</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{msg.settingsResetHint}</p>
        </div>

        {resetSuccess && (
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 rounded-xl">
            <CheckCircle2 className="w-4 h-4" />
            <span>{msg.settingsResetDone}</span>
          </div>
        )}

        {!confirmingReset ? (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmingReset(true)}
            leftIcon={<Trash2 className="w-4 h-4" />}
          >
            {msg.settingsResetBtn}
          </Button>
        ) : (
          <div className="bg-[#032b35] border border-rose-500/30 rounded-xl p-3 space-y-2.5">
            <p className="text-xs font-bold text-rose-200">{msg.settingsResetConfirmText}</p>
            <div className="flex items-center gap-2">
              <Button variant="danger" size="sm" onClick={handleConfirmReset}>
                {msg.settingsResetConfirmYes}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmingReset(false)}
              >
                {msg.settingsResetConfirmCancel}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
