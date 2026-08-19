import React from 'react';
import { BaseRunners, InningHalf, InningScore, Team } from '../types';
import { Volume2, VolumeX } from 'lucide-react';

interface ScoreboardProps {
  userTeam: Team;
  aiTeam: Team;
  inning: number;
  half: InningHalf;
  inningScores: InningScore[];
  userScore: number;
  aiScore: number;
  userHits: number;
  aiHits: number;
  balls: number;
  strikes: number;
  outs: number;
  runners: BaseRunners;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  userTeam,
  aiTeam,
  inning,
  half,
  inningScores,
  userScore,
  aiScore,
  userHits,
  aiHits,
  balls,
  strikes,
  outs,
  runners,
  isMuted,
  onToggleMute,
}) => {
  return (
    <div className="w-full bg-slate-900/95 border-2 border-slate-700/80 rounded-xl p-3 shadow-xl backdrop-blur-md text-slate-100 font-sans">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Left: 3-Inning Line Score Table */}
        <div className="md:col-span-7 overflow-x-auto">
          <table className="w-full text-center text-xs sm:text-sm font-semibold border-collapse">
            <thead>
              <tr className="bg-slate-800/80 text-slate-400 border-b border-slate-700">
                <th className="py-1 px-2 text-left w-24">TEAM</th>
                <th className={`py-1 px-2 ${inning === 1 ? 'text-amber-400 font-bold' : ''}`}>1</th>
                <th className={`py-1 px-2 ${inning === 2 ? 'text-amber-400 font-bold' : ''}`}>2</th>
                <th className={`py-1 px-2 ${inning === 3 ? 'text-amber-400 font-bold' : ''}`}>3</th>
                <th className="py-1 px-2 bg-slate-950/60 text-amber-300 font-black">R</th>
                <th className="py-1 px-2 text-slate-300">H</th>
                <th className="py-1 px-2 text-slate-400">E</th>
              </tr>
            </thead>
            <tbody>
              {/* Away Team (User - TOP) */}
              <tr className={`border-b border-slate-800/60 ${half === 'TOP' ? 'bg-blue-950/30' : ''}`}>
                <td className="py-1 px-2 text-left font-bold text-blue-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"></span>
                  {userTeam.shortName}
                </td>
                <td className="py-1 px-2 text-slate-200">{inningScores[0]?.top ?? '-'}</td>
                <td className="py-1 px-2 text-slate-200">{inningScores[1]?.top ?? '-'}</td>
                <td className="py-1 px-2 text-slate-200">{inningScores[2]?.top ?? '-'}</td>
                <td className="py-1 px-2 bg-slate-950/40 text-base font-black text-amber-400">{userScore}</td>
                <td className="py-1 px-2 font-bold text-slate-300">{userHits}</td>
                <td className="py-1 px-2 text-slate-400">0</td>
              </tr>
              {/* Home Team (AI - BOTTOM) */}
              <tr className={half === 'BOTTOM' ? 'bg-red-950/30' : ''}>
                <td className="py-1 px-2 text-left font-bold text-red-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span>
                  {aiTeam.shortName}
                </td>
                <td className="py-1 px-2 text-slate-200">{inningScores[0]?.bottom ?? '-'}</td>
                <td className="py-1 px-2 text-slate-200">{inningScores[1]?.bottom ?? '-'}</td>
                <td className="py-1 px-2 text-slate-200">{inningScores[2]?.bottom ?? '-'}</td>
                <td className="py-1 px-2 bg-slate-950/40 text-base font-black text-amber-400">{aiScore}</td>
                <td className="py-1 px-2 font-bold text-slate-300">{aiHits}</td>
                <td className="py-1 px-2 text-slate-400">0</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Center: Inning Indicator & BSO Board */}
        <div className="md:col-span-3 flex items-center justify-around bg-slate-950/80 rounded-lg p-2 border border-slate-800">
          {/* Current Inning Indicator */}
          <div className="flex flex-col items-center justify-center px-2">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider">INNING</span>
            <div className="flex items-center gap-1 text-base font-black text-amber-400">
              <span>{half === 'TOP' ? '▲' : '▼'}</span>
              <span>{inning}회</span>
            </div>
            <span className="text-[9px] text-slate-400">{half === 'TOP' ? '초 (공격)' : '말 (수비)'}</span>
          </div>

          {/* BSO Count Indicators */}
          <div className="flex flex-col gap-1 text-xs font-mono font-bold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 text-emerald-400">B</span>
              <div className="flex gap-1">
                <span className={`w-2.5 h-2.5 rounded-full ${balls >= 1 ? 'bg-emerald-500 shadow-sm shadow-emerald-500' : 'bg-slate-800'}`} />
                <span className={`w-2.5 h-2.5 rounded-full ${balls >= 2 ? 'bg-emerald-500 shadow-sm shadow-emerald-500' : 'bg-slate-800'}`} />
                <span className={`w-2.5 h-2.5 rounded-full ${balls >= 3 ? 'bg-emerald-500 shadow-sm shadow-emerald-500' : 'bg-slate-800'}`} />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 text-amber-400">S</span>
              <div className="flex gap-1">
                <span className={`w-2.5 h-2.5 rounded-full ${strikes >= 1 ? 'bg-amber-500 shadow-sm shadow-amber-500' : 'bg-slate-800'}`} />
                <span className={`w-2.5 h-2.5 rounded-full ${strikes >= 2 ? 'bg-amber-500 shadow-sm shadow-amber-500' : 'bg-slate-800'}`} />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 text-rose-500">O</span>
              <div className="flex gap-1">
                <span className={`w-2.5 h-2.5 rounded-full ${outs >= 1 ? 'bg-rose-600 shadow-sm shadow-rose-600' : 'bg-slate-800'}`} />
                <span className={`w-2.5 h-2.5 rounded-full ${outs >= 2 ? 'bg-rose-600 shadow-sm shadow-rose-600' : 'bg-slate-800'}`} />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Diamond Runner Graphic & Mute */}
        <div className="md:col-span-2 flex items-center justify-between md:justify-around px-2">
          {/* Base Diamond */}
          <div className="relative w-12 h-12 flex items-center justify-center">
            {/* 2nd Base */}
            <div
              className={`absolute top-0 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 border ${
                runners.second ? 'bg-amber-400 border-amber-300 shadow-md shadow-amber-500' : 'bg-slate-800 border-slate-700'
              }`}
            />
            {/* 3rd Base */}
            <div
              className={`absolute top-1/2 left-0 -translate-y-1/2 w-3.5 h-3.5 rotate-45 border ${
                runners.third ? 'bg-amber-400 border-amber-300 shadow-md shadow-amber-500' : 'bg-slate-800 border-slate-700'
              }`}
            />
            {/* 1st Base */}
            <div
              className={`absolute top-1/2 right-0 -translate-y-1/2 w-3.5 h-3.5 rotate-45 border ${
                runners.first ? 'bg-amber-400 border-amber-300 shadow-md shadow-amber-500' : 'bg-slate-800 border-slate-700'
              }`}
            />
            {/* Home Plate */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-slate-300 rounded-xs" />
          </div>

          {/* Sound Toggle */}
          <button
            id="sound-toggle-btn"
            onClick={onToggleMute}
            title={isMuted ? '음소거 해제' : '음소거'}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>
    </div>
  );
};
