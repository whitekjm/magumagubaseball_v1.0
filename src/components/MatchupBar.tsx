import React from 'react';
import { Player, Team } from '../types';
import { Activity, Gauge, Swords, Trophy, Zap } from 'lucide-react';

interface MatchupBarProps {
  batter: Player;
  pitcher: Player;
  battingTeam: Team;
  pitchingTeam: Team;
  isUserBatting: boolean;
}

export const MatchupBar: React.FC<MatchupBarProps> = ({
  batter,
  pitcher,
  battingTeam,
  pitchingTeam,
  isUserBatting,
}) => {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-sans">
      {/* Batter Card */}
      <div
        className={`p-2.5 rounded-xl border flex items-center justify-between transition-colors ${
          isUserBatting
            ? 'bg-blue-950/50 border-blue-600/60 text-blue-100 shadow-sm'
            : 'bg-slate-900/60 border-slate-800 text-slate-300'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm text-white shadow-xs"
            style={{ backgroundColor: battingTeam.color }}
          >
            {batter.number}
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold text-sm text-white">
              <span>{batter.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-slate-800 text-amber-400 font-mono">
                {batter.position}
              </span>
            </div>
            <span className="text-[10px] text-slate-400">타자 ({battingTeam.shortName})</span>
          </div>
        </div>

        {/* Batter Stats */}
        <div className="flex items-center gap-3 font-mono">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">컨택</span>
            <span className="font-bold text-emerald-400">{batter.contact}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">파워</span>
            <span className="font-bold text-rose-400">{batter.power}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">주루</span>
            <span className="font-bold text-cyan-400">{batter.speed}</span>
          </div>
        </div>
      </div>

      {/* Pitcher Card */}
      <div
        className={`p-2.5 rounded-xl border flex items-center justify-between transition-colors ${
          !isUserBatting
            ? 'bg-red-950/50 border-red-600/60 text-red-100 shadow-sm'
            : 'bg-slate-900/60 border-slate-800 text-slate-300'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm text-white shadow-xs"
            style={{ backgroundColor: pitchingTeam.color }}
          >
            {pitcher.number}
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold text-sm text-white">
              <span>{pitcher.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-slate-800 text-amber-400 font-mono">
                {pitcher.position}
              </span>
            </div>
            <span className="text-[10px] text-slate-400">투수 ({pitchingTeam.shortName})</span>
          </div>
        </div>

        {/* Pitcher Stats */}
        <div className="flex items-center gap-3 font-mono">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">구속</span>
            <span className="font-bold text-rose-400">{pitcher.velocity}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">제구</span>
            <span className="font-bold text-cyan-400">{pitcher.control}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">변화</span>
            <span className="font-bold text-amber-400">{pitcher.breaking}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
