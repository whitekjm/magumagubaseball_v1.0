import React from 'react';
import { UserStats } from '../types';
import { Award, Flame, Play, Sparkles, Trophy, Zap } from 'lucide-react';

interface TitleScreenProps {
  stats: UserStats;
  onStartGame: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ stats, onStartGame }) => {
  return (
    <div className="relative w-full max-w-4xl mx-auto min-h-[560px] bg-slate-900 border-2 border-slate-700/80 rounded-2xl p-6 sm:p-10 shadow-2xl flex flex-col items-center justify-between overflow-hidden text-slate-100">
      {/* Background Lighting / Arcade Effects */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header Badge */}
      <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/80 border border-slate-700 rounded-full text-xs font-bold text-amber-400">
        <Sparkles className="w-3.5 h-3.5" />
        <span>3-INNING ARCADE BASEBALL</span>
      </div>

      {/* Logo & Title */}
      <div className="text-center my-4">
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-transparent bg-clip-text bg-linear-to-r from-amber-400 via-yellow-200 to-amber-500 drop-shadow-md">
          MAGUMAGU BASEBALL
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-2 font-medium">
          빠르고 짜릿한 3이닝 1인용 아케이드 웹 야구 게임!
        </p>
      </div>

      {/* Feature & Rules Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full my-4">
        <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
          <Zap className="w-6 h-6 text-amber-400 mx-auto mb-1.5" />
          <h3 className="font-bold text-sm text-slate-100">스피디한 3이닝 승부</h3>
          <p className="text-xs text-slate-400 mt-1">공격과 수비를 직접 플레이하며 3이닝 동안 최고 득점을 기록하세요.</p>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
          <Flame className="w-6 h-6 text-rose-500 mx-auto mb-1.5" />
          <h3 className="font-bold text-sm text-slate-100">타격 타이밍 & 구종</h3>
          <p className="text-xs text-slate-400 mt-1">직구, 커브, 슬라이더, 체인지업을 공략하고 파워 스윙으로 홈런을 터뜨리세요!</p>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
          <Trophy className="w-6 h-6 text-cyan-400 mx-auto mb-1.5" />
          <h3 className="font-bold text-sm text-slate-100">통계 & 기록 저장</h3>
          <p className="text-xs text-slate-400 mt-1">승패, 통산 홈런, 최다 득점 및 연승 기록이 자동 저장됩니다.</p>
        </div>
      </div>

      {/* User Career Stats Preview */}
      <div className="w-full bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-around gap-3 text-xs">
        <div className="text-center">
          <span className="text-slate-400 block text-[11px]">전적</span>
          <span className="font-mono font-bold text-slate-100">
            {stats.wins}승 {stats.losses}패 {stats.draws}무
          </span>
        </div>
        <div className="text-center">
          <span className="text-slate-400 block text-[11px]">통산 홈런</span>
          <span className="font-mono font-bold text-amber-400">{stats.totalHomeRuns}개</span>
        </div>
        <div className="text-center">
          <span className="text-slate-400 block text-[11px]">최고 득점</span>
          <span className="font-mono font-bold text-emerald-400">{stats.highestScore}점</span>
        </div>
        <div className="text-center">
          <span className="text-slate-400 block text-[11px]">최고 연승</span>
          <span className="font-mono font-bold text-cyan-400">{stats.bestStreak}연승</span>
        </div>
      </div>

      {/* Start Action */}
      <div className="mt-6 w-full max-w-sm">
        <button
          id="btn-game-start"
          onClick={onStartGame}
          className="w-full py-4 px-8 bg-linear-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xl rounded-xl shadow-xl shadow-amber-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-6 h-6 fill-slate-950" />
          경기 시작 (3-Inning Match)
        </button>
        <p className="text-center text-[11px] text-slate-500 mt-2">
          조작법: Space(스윙/투구), S(파워 모드), A/D(코스 이동), 마우스 클릭/드래그
        </p>
      </div>
    </div>
  );
};
