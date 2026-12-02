import React, { useState, useMemo } from 'react';
import { ArrowLeft, Trophy, Copy, Check } from 'lucide-react';
import {
  loadBoardInput,
  loadUnitResultLines,
  saveBoardInput,
} from '../../utils/vocabGameUtils';
import { Card } from '../ui/Card';
import { Textarea } from '../ui/Textarea';

interface VocabLeaderboardProps {
  unitId: number;
  unitTitle: string;
  onBack: () => void;
}

export const VocabLeaderboard: React.FC<VocabLeaderboardProps> = ({
  unitId,
  unitTitle,
  onBack,
}) => {
  const [boardText, setBoardText] = useState(() => loadBoardInput(unitId));
  const [copiedLine, setCopiedLine] = useState<string | null>(null);
  const myLines = useMemo(() => loadUnitResultLines(unitId), [unitId]);

  const handleBoardChange = (val: string) => {
    setBoardText(val);
    saveBoardInput(unitId, val);
  };

  const rankings = useMemo(() => {
    const prefix = `NAV-A1-U${unitId}`;
    const byStudent: Record<string, { best: number; acts: Set<string> }> = {};
    boardText.split('\n').forEach(line => {
      const parts = line.trim().split('|');
      if (parts[0] !== prefix || parts.length < 6) return;
      const student = parts[1];
      const act = parts[2];
      const pts = Number(parts[3]) || 0;
      if (!byStudent[student]) {
        byStudent[student] = { best: 0, acts: new Set() };
      }
      byStudent[student].best = Math.max(byStudent[student].best, pts);
      byStudent[student].acts.add(act);
    });
    return Object.entries(byStudent).sort((a, b) => b[1].best - a[1].best);
  }, [boardText, unitId]);

  const handleCopy = async (line: string) => {
    try {
      await navigator.clipboard.writeText(line);
      setCopiedLine(line);
      setTimeout(() => setCopiedLine(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Menyu
        </button>
        <span className="text-xs font-extrabold text-[#d4ff00]">
          Unit {unitId} • {unitTitle}
        </span>
      </div>

      <Card className="space-y-4 bg-[#053742]/90 border-[#d4ff00]/25">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h2 className="text-xl font-black text-white">Sinf Reytingi (Leaderboard)</h2>
        </div>
        <p className="text-xs text-slate-300">
          O‘qituvchi uchun: o‘quvchilarning natija qatorlarini (har bir qatorda bittadan) shu yerga joylashtiring.
        </p>

        <Textarea
          rows={4}
          value={boardText}
          onChange={e => handleBoardChange(e.target.value)}
          placeholder={`NAV-A1-U${unitId}|Ali|Quiz|120|10/10|2026-12-03`}
          className="font-mono text-xs"
        />

        {rankings.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-700/70">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#032b35] text-xs uppercase text-[#d4ff00]">
                <tr>
                  <th className="px-4 py-2.5">#</th>
                  <th className="px-4 py-2.5">Ism</th>
                  <th className="px-4 py-2.5">Eng yuqori ball</th>
                  <th className="px-4 py-2.5">Mashqlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {rankings.map(([name, info], i) => (
                  <tr key={name} className="bg-[#053742]/50">
                    <td className="px-4 py-2.5 font-bold">
                      {['🥇', '🥈', '🥉'][i] || i + 1}
                    </td>
                    <td className="px-4 py-2.5 font-bold text-white">{name}</td>
                    <td className="px-4 py-2.5 font-extrabold text-[#d4ff00]">{info.best} ⭐</td>
                    <td className="px-4 py-2.5 text-slate-300">{info.acts.size} ta o‘yin</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">Hozircha reytingda natijalar yo‘q.</p>
        )}
      </Card>

      <Card className="space-y-3 bg-[#053742]/80 border-slate-700/70">
        <h3 className="text-sm font-extrabold text-white">Ushbu qurilmadagi natijalarim</h3>
        {myLines.length > 0 ? (
          <div className="space-y-2">
            {myLines
              .slice(-8)
              .reverse()
              .map((line, i) => (
                <div
                  key={`${line}-${i}`}
                  className="flex items-center justify-between gap-2 bg-[#032b35] px-3 py-2 rounded-xl border border-slate-700/60"
                >
                  <code className="text-[11px] text-slate-200 truncate">{line}</code>
                  <button
                    type="button"
                    onClick={() => handleCopy(line)}
                    className="shrink-0 text-xs font-bold text-[#d4ff00] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedLine === line ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Nusxalandi
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Nusxa
                      </>
                    )}
                  </button>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">Hali saqlangan natijalar yo‘q.</p>
        )}
      </Card>
    </div>
  );
};
