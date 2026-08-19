import React from 'react';
import { GamePhase, PitchConfig, PitchType } from '../types';
import { PITCH_TYPES } from '../data/baseballData';
import { Flame, Shield, Sparkles, Target, Zap } from 'lucide-react';

interface ControlsProps {
  phase: GamePhase;
  isUserBatting: boolean;
  isPowerSwing: boolean;
  onTogglePowerSwing: () => void;
  onSwing: () => void;
  selectedPitch: PitchType;
  onSelectPitch: (type: PitchType) => void;
  onThrowPitch: () => void;
  batAim: { x: number; y: number };
  onAimChange: (x: number, y: number) => void;
  onNextReady: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  phase,
  isUserBatting,
  isPowerSwing,
  onTogglePowerSwing,
  onSwing,
  selectedPitch,
  onSelectPitch,
  onThrowPitch,
  batAim,
  onAimChange,
  onNextReady,
}) => {
  if (phase === 'READY' || phase === 'INNING_TRANSITION') {
    return (
      <div className="w-full flex justify-center py-2">
        <button
          id="btn-ready-next"
          onClick={onNextReady}
          className="px-8 py-3.5 bg-linear-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-lg rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Zap className="w-5 h-5 fill-slate-950" />
          {phase === 'INNING_TRANSITION' ? '다음 이닝 시작' : '플레이 시작 (Space)'}
        </button>
      </div>
    );
  }

  if (phase === 'AT_BAT_RESULT') {
    return (
      <div className="w-full flex justify-center py-2">
        <button
          id="btn-next-pitch"
          onClick={onNextReady}
          className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-lg rounded-xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Zap className="w-5 h-5" />
          다음 투구 (Space)
        </button>
      </div>
    );
  }

  // --- BATTING CONTROLS (USER IS ATTACKING) ---
  if (isUserBatting) {
    const isPitchActive = phase === 'PITCHING' || phase === 'BATTING_WINDOW';

    return (
      <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Left: Batting Aim Presets */}
        <div className="flex items-center gap-1.5 w-full md:w-auto justify-center">
          <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
            <Target className="w-3.5 h-3.5 text-blue-400" />
            타격 코스:
          </span>
          <button
            id="aim-left-btn"
            onClick={() => onAimChange(0.42, batAim.y)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
              batAim.x < 0.48 ? 'bg-blue-600 border-blue-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            좌 (A)
          </button>
          <button
            id="aim-center-btn"
            onClick={() => onAimChange(0.5, 0.55)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
              batAim.x >= 0.48 && batAim.x <= 0.52 ? 'bg-blue-600 border-blue-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            중앙
          </button>
          <button
            id="aim-right-btn"
            onClick={() => onAimChange(0.58, batAim.y)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
              batAim.x > 0.52 ? 'bg-blue-600 border-blue-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            우 (D)
          </button>
        </div>

        {/* Center: Power Mode Toggle */}
        <div className="flex items-center gap-2">
          <button
            id="power-swing-toggle"
            onClick={onTogglePowerSwing}
            className={`px-4 py-2 text-xs font-black rounded-lg border transition-all flex items-center gap-1.5 ${
              isPowerSwing
                ? 'bg-rose-600 border-rose-400 text-white shadow-md shadow-rose-600/30'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Flame className={`w-4 h-4 ${isPowerSwing ? 'fill-yellow-300 text-yellow-300' : 'text-slate-400'}`} />
            {isPowerSwing ? '강타 모드 ON (S)' : '정확 타격 모드 (S)'}
          </button>
        </div>

        {/* Right: Big Swing Button */}
        <div className="w-full md:w-auto flex justify-center">
          <button
            id="main-swing-btn"
            onClick={onSwing}
            disabled={!isPitchActive}
            className={`w-full md:w-48 py-3.5 px-6 font-black text-lg rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${
              isPitchActive
                ? isPowerSwing
                  ? 'bg-linear-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white active:scale-95 shadow-rose-600/30 cursor-pointer animate-pulse'
                  : 'bg-linear-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white active:scale-95 shadow-blue-600/30 cursor-pointer animate-pulse'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            {isPitchActive ? (isPowerSwing ? '파워 스윙! (SPACE)' : '스윙! (SPACE)') : '투구 대기중...'}
          </button>
        </div>
      </div>
    );
  }

  // --- PITCHING CONTROLS (USER IS DEFENDING) ---
  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg flex flex-col md:flex-row gap-3 items-center justify-between">
      {/* Pitch Arsenal Selection */}
      <div className="flex flex-wrap items-center gap-1.5 justify-center">
        <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
          <Shield className="w-3.5 h-3.5 text-red-400" />
          구종 선택:
        </span>
        {Object.values(PITCH_TYPES).map((pitch: PitchConfig, idx) => (
          <button
            key={pitch.type}
            id={`pitch-btn-${pitch.type.toLowerCase()}`}
            onClick={() => onSelectPitch(pitch.type)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
              selectedPitch === pitch.type
                ? 'bg-red-600 border-red-400 text-white shadow-sm shadow-red-500/30'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {idx + 1}. {pitch.nameKr} ({pitch.baseSpeed}km)
          </button>
        ))}
      </div>

      {/* Throw Button */}
      <div className="w-full md:w-auto flex justify-center">
        <button
          id="throw-pitch-btn"
          onClick={onThrowPitch}
          disabled={phase === 'PITCHING' || phase === 'BATTING_WINDOW'}
          className={`w-full md:w-48 py-3 px-6 font-black text-base rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${
            phase !== 'PITCHING' && phase !== 'BATTING_WINDOW'
              ? 'bg-linear-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white active:scale-95 cursor-pointer shadow-red-600/30'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
          }`}
        >
          <Zap className="w-4 h-4 fill-white" />
          투구 던지기 (Space)
        </button>
      </div>
    </div>
  );
};
