import React, { useEffect } from 'react';
import { InningScore, Team, UserStats } from '../types';
import confetti from 'canvas-confetti';
import { Award, RotateCcw, Sparkles, Trophy, Home } from 'lucide-react';

interface ResultModalProps {
  userTeam: Team;
  aiTeam: Team;
  userScore: number;
  aiScore: number;
  userHits: number;
  aiHits: number;
  inningScores: InningScore[];
  stats: UserStats;
  onPlayAgain: () => void;
  onGoToTitle: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  userTeam,
  aiTeam,
  userScore,
  aiScore,
  userHits,
  aiHits,
  inningScores,
  stats,
  onPlayAgain,
  onGoToTitle,
}) => {
  const isVictory = userScore > aiScore;
  const isDraw = userScore === aiScore;

  useEffect(() => {
    if (isVictory) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isVictory]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-lg bg-slate-900 border-2 border-slate-700 rounded-2xl p-6 shadow-2xl text-slate-100 flex flex-col items-center animate-in fade-in zoom-in duration-300">
        {/* Victory/Defeat Badge */}
        <div
          className={`px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase mb-3 flex items-center gap-1.5 ${
            isVictory
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              : isDraw
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
          }`}
        >
          {isVictory ? <Trophy className="w-4 h-4" /> : <Award className="w-4 h-4" />}
          <span>{isVictory ? '승리 (VICTORY)' : isDraw ? '무승부 (DRAW)' : '패배 (DEFEAT)'}</span>
        </div>

        {/* Big Score Header */}
        <div className="flex items-center justify-center gap-6 my-2">
          <div className="text-center">
            <span className="text-xs font-bold text-blue-400 block">{userTeam.name}</span>
            <span className="text-4xl sm:text-5xl font-black text-amber-400 font-mono">{userScore}</span>
          </div>
          <span className="text-2xl font-black text-slate-600">:</span>
          <div className="text-center">
            <span className="text-xs font-bold text-red-400 block">{aiTeam.name}</span>
            <span className="text-4xl sm:text-5xl font-black text-slate-300 font-mono">{aiScore}</span>
          </div>
        </div>

        {/* Line Score Table */}
        <div className="w-full my-4 bg-slate-950/70 rounded-xl p-3 border border-slate-800">
          <table className="w-full text-center text-xs font-semibold">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800 pb-1">
                <th className="text-left py-1">팀</th>
                <th>1회</th>
                <th>2회</th>
                <th>3회</th>
                <th className="font-bold text-amber-300">R</th>
                <th>H</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-800/40 text-blue-300">
                <td className="text-left font-bold py-1.5">{userTeam.shortName}</td>
                <td>{inningScores[0]?.top ?? 0}</td>
                <td>{inningScores[1]?.top ?? 0}</td>
                <td>{inningScores[2]?.top ?? 0}</td>
                <td className="font-bold text-amber-400">{userScore}</td>
                <td>{userHits}</td>
              </tr>
              <tr className="text-red-300">
                <td className="text-left font-bold py-1.5">{aiTeam.shortName}</td>
                <td>{inningScores[0]?.bottom ?? 0}</td>
                <td>{inningScores[1]?.bottom ?? 0}</td>
                <td>{inningScores[2]?.bottom ?? 0}</td>
                <td className="font-bold text-amber-400">{aiScore}</td>
                <td>{aiHits}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Career Summary */}
        <div className="w-full grid grid-cols-3 gap-2 bg-slate-800/50 p-2.5 rounded-xl text-center text-xs border border-slate-700/50 mb-5">
          <div>
            <span className="text-[10px] text-slate-400 block">통산 전적</span>
            <span className="font-mono font-bold text-slate-200">
              {stats.wins}승 {stats.losses}패
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">통산 홈런</span>
            <span className="font-mono font-bold text-amber-400">{stats.totalHomeRuns}개</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">현재 연승</span>
            <span className="font-mono font-bold text-cyan-400">{stats.currentStreak}연승</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 w-full">
          <button
            id="btn-play-again"
            onClick={onPlayAgain}
            className="flex-1 py-3 px-4 bg-linear-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            다시 플레이 (Play Again)
          </button>
          <button
            id="btn-go-to-title"
            onClick={onGoToTitle}
            className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            메인 메뉴
          </button>
        </div>
      </div>
    </div>
  );
};
