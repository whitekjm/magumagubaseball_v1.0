import React, { useEffect, useRef } from 'react';
import {
  BallPhysics,
  BaseRunners,
  GamePhase,
  InningHalf,
  PitchConfig,
  Player,
  PlayResult,
  TimingQuality,
} from '../types';
import { STRIKE_ZONE } from '../game/baseballEngine';

interface BaseballCanvasProps {
  phase: GamePhase;
  half: InningHalf;
  isUserBatting: boolean;
  batter: Player;
  pitcher: Player;
  currentPitch: PitchConfig | null;
  ballState: BallPhysics | null;
  batAim: { x: number; y: number };
  onAimChange: (x: number, y: number) => void;
  isSwinging: boolean;
  isPowerSwing: boolean;
  swingProgress: number; // 0 to 1
  playResult: PlayResult | null;
  runners: BaseRunners;
  stadiumMessage: string | null;
}

export const BaseballCanvas: React.FC<BaseballCanvasProps> = ({
  phase,
  half,
  isUserBatting,
  batter,
  pitcher,
  currentPitch,
  ballState,
  batAim,
  onAimChange,
  isSwinging,
  isPowerSwing,
  swingProgress,
  playResult,
  runners,
  stadiumMessage,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Mouse & Touch aiming handler
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !isUserBatting || phase === 'GAME_OVER') return;
    const rect = canvasRef.current.getBoundingClientRect();
    const rawX = (e.clientX - rect.left) / rect.width;
    const rawY = (e.clientY - rect.top) / rect.height;

    // Clamp aim near strike zone
    const clampedX = Math.max(0.28, Math.min(0.72, rawX));
    const clampedY = Math.max(0.35, Math.min(0.78, rawY));
    onAimChange(clampedX, clampedY);
  };

  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const resize = () => {
      if (!containerRef.current || !canvas) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (containerRef.current) observer.observe(containerRef.current);

    let frameCount = 0;

    const render = () => {
      frameCount++;
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);

      ctx.clearRect(0, 0, w, h);

      // --- 1. STADIUM BACKGROUND & OUTFIELD ---
      // Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.4);
      skyGrad.addColorStop(0, '#1e3a8a');
      skyGrad.addColorStop(0.5, '#3b82f6');
      skyGrad.addColorStop(1, '#93c5fd');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h * 0.38);

      // Stadium Stands / Crowd
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, h * 0.22, w, h * 0.16);

      // Animated Crowd Dots
      for (let i = 0; i < 40; i++) {
        const cx = (i / 40) * w + ((i % 3) * 4);
        const cy = h * 0.25 + (Math.sin(frameCount * 0.08 + i) * 2);
        ctx.fillStyle = i % 2 === 0 ? '#f87171' : '#60a5fa';
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outfield Wall / Fence
      ctx.fillStyle = '#065f46';
      ctx.fillRect(0, h * 0.34, w, h * 0.07);

      // Outfield wall padding line & text
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.34);
      ctx.lineTo(w, h * 0.34);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ MAGUMAGU 3-INNING ARENA ⚡', w * 0.5, h * 0.385);

      // --- 2. FIELD (OUTFIELD GRASS & INFIELD DIRT) ---
      // Outfield Lush Grass
      const grassGrad = ctx.createLinearGradient(0, h * 0.4, 0, h);
      grassGrad.addColorStop(0, '#15803d');
      grassGrad.addColorStop(0.5, '#16a34a');
      grassGrad.addColorStop(1, '#22c55e');
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, h * 0.4, w, h * 0.6);

      // Mowing stripes
      for (let y = h * 0.4; y < h; y += 22) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.fillRect(0, y, w, 11);
      }

      // Infield Dirt Diamond (Perspective Trapezoid/Rhombus)
      ctx.fillStyle = '#c28854'; // Warm clay dirt
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.42); // 2nd base
      ctx.lineTo(w * 0.88, h * 0.68); // 1st base
      ctx.lineTo(w * 0.5, h * 0.94); // Home plate
      ctx.lineTo(w * 0.12, h * 0.68); // 3rd base
      ctx.closePath();
      ctx.fill();

      // Infield Grass Inner Cut
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.48);
      ctx.lineTo(w * 0.72, h * 0.68);
      ctx.lineTo(w * 0.5, h * 0.85);
      ctx.lineTo(w * 0.28, h * 0.68);
      ctx.closePath();
      ctx.fill();

      // Pitcher Mound Dirt Circle
      ctx.fillStyle = '#b47743';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.52, w * 0.11, h * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pitcher Rubber Plate
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w * 0.48, h * 0.515, w * 0.04, 3);

      // Foul Lines (Chalk)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.92);
      ctx.lineTo(0, h * 0.5); // 3rd base foul line
      ctx.moveTo(w * 0.5, h * 0.92);
      ctx.lineTo(w, h * 0.5); // 1st base foul line
      ctx.stroke();

      // Bases (1st, 2nd, 3rd)
      const drawBase = (bx: number, by: number, occupied: boolean, runnerName?: string) => {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = occupied ? '#f59e0b' : '#f8fafc';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-7, -7, 14, 14);
        ctx.strokeRect(-7, -7, 14, 14);
        ctx.restore();

        if (occupied && runnerName) {
          // Cute SD Runner avatar
          ctx.fillStyle = '#1e3a8a';
          ctx.beginPath();
          ctx.arc(bx, by - 14, 6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#fed7aa';
          ctx.beginPath();
          ctx.arc(bx, by - 22, 5, 0, Math.PI * 2);
          ctx.fill();

          // Cap
          ctx.fillStyle = '#2563eb';
          ctx.beginPath();
          ctx.arc(bx, by - 24, 5, Math.PI, Math.PI * 2);
          ctx.fill();

          // Runner label
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(runnerName, bx, by - 30);
        }
      };

      drawBase(w * 0.78, h * 0.68, !!runners.first, runners.first?.name);
      drawBase(w * 0.5, h * 0.44, !!runners.second, runners.second?.name);
      drawBase(w * 0.22, h * 0.68, !!runners.third, runners.third?.name);

      // Home Plate & Batter Box
      const plateX = w * 0.5;
      const plateY = h * 0.88;

      // Batter Box Left & Right
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(plateX - w * 0.16, plateY - 18, w * 0.1, 44);
      ctx.strokeRect(plateX + w * 0.06, plateY - 18, w * 0.1, 44);

      // Home Plate (Pentagon)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(plateX - 12, plateY);
      ctx.lineTo(plateX + 12, plateY);
      ctx.lineTo(plateX + 12, plateY + 10);
      ctx.lineTo(plateX, plateY + 18);
      ctx.lineTo(plateX - 12, plateY + 10);
      ctx.closePath();
      ctx.fill();

      // --- 3. CHARACTERS (PITCHER, CATCHER, UMPIRE, BATTER) ---
      // Catcher & Umpire
      // Umpire
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(plateX, plateY + 38, 11, 0, Math.PI * 2); // body
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(plateX, plateY + 26, 9, 0, Math.PI * 2); // mask/head
      ctx.fill();

      // Catcher
      ctx.fillStyle = pitcher.avatarColor;
      ctx.beginPath();
      ctx.arc(plateX, plateY + 16, 12, 0, Math.PI * 2);
      ctx.fill();
      // Catcher helmet & mitt
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(plateX, plateY + 8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(plateX - 14, plateY + 8, 8, 8); // mitt

      // Pitcher (at mound)
      const pX = w * 0.5;
      const pY = h * 0.50;
      const isPitcherThrowing = phase === 'PITCHING' || phase === 'BATTING_WINDOW';
      const armAngle = isPitcherThrowing ? Math.PI * 0.75 : Math.sin(frameCount * 0.05) * 0.15;

      // Pitcher Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(pX, pY + 12, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pitcher Body (SD Chibi proportion)
      ctx.fillStyle = pitcher.avatarColor;
      ctx.beginPath();
      ctx.arc(pX, pY + 2, 10, 0, Math.PI * 2);
      ctx.fill();

      // Pitcher Head
      ctx.fillStyle = pitcher.skinTone;
      ctx.beginPath();
      ctx.arc(pX, pY - 10, 9, 0, Math.PI * 2);
      ctx.fill();

      // Pitcher Cap
      ctx.fillStyle = pitcher.avatarColor;
      ctx.beginPath();
      ctx.arc(pX, pY - 13, 9, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(pX - 9, pY - 14, 18, 3);

      // Pitcher Arm & Glove
      ctx.strokeStyle = pitcher.skinTone;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pX + 8, pY);
      ctx.lineTo(pX + 8 + Math.cos(armAngle) * 12, pY + Math.sin(armAngle) * 12);
      ctx.stroke();

      // Pitcher Name Tag
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`P: ${pitcher.name} #${pitcher.number}`, pX, pY - 24);

      // Batter (In right-handed batter box)
      const bX = plateX - w * 0.11;
      const bY = plateY;

      // Batter Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(bX, bY + 14, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Batter Body
      ctx.fillStyle = batter.avatarColor;
      ctx.beginPath();
      ctx.arc(bX, bY + 2, 12, 0, Math.PI * 2);
      ctx.fill();

      // Batter Head & Helmet
      ctx.fillStyle = batter.skinTone;
      ctx.beginPath();
      ctx.arc(bX, bY - 12, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = batter.avatarColor; // Helmet
      ctx.beginPath();
      ctx.arc(bX, bY - 15, 10, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      ctx.fillRect(bX - 10, bY - 16, 20, 4);

      // Batter Stance / Swing Bat
      ctx.save();
      ctx.translate(bX + 4, bY - 4);
      let batAngle = -Math.PI * 0.45; // resting stance
      if (isSwinging) {
        batAngle = -Math.PI * 0.45 + swingProgress * Math.PI * 1.25;
      }
      ctx.rotate(batAngle);

      // Bat handle & barrel
      ctx.fillStyle = isPowerSwing ? '#dc2626' : '#d97706';
      ctx.fillRect(0, -4, 28, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(20, -5, 10, 8); // sweet spot tip

      if (isSwinging) {
        // Swing trail blur
        ctx.strokeStyle = isPowerSwing ? 'rgba(239, 68, 68, 0.6)' : 'rgba(251, 191, 36, 0.6)';
        ctx.lineWidth = isPowerSwing ? 8 : 4;
        ctx.beginPath();
        ctx.arc(0, 0, 26, -Math.PI * 0.4, batAngle);
        ctx.stroke();
      }
      ctx.restore();

      // Batter Name Tag
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${batter.name} #${batter.number}`, bX, bY - 30);

      // --- 4. STRIKE ZONE & AIMING RETICLE ---
      const szLeft = w * STRIKE_ZONE.minX;
      const szRight = w * STRIKE_ZONE.maxX;
      const szTop = h * STRIKE_ZONE.minY;
      const szBottom = h * STRIKE_ZONE.maxY;
      const szWidth = szRight - szLeft;
      const szHeight = szBottom - szTop;

      // Strike Zone 3x3 Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(szLeft, szTop, szWidth, szHeight);

      // 3x3 Inner Dividers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath();
      ctx.moveTo(szLeft + szWidth / 3, szTop);
      ctx.lineTo(szLeft + szWidth / 3, szBottom);
      ctx.moveTo(szLeft + (szWidth * 2) / 3, szTop);
      ctx.lineTo(szLeft + (szWidth * 2) / 3, szBottom);
      ctx.moveTo(szLeft, szTop + szHeight / 3);
      ctx.lineTo(szRight, szTop + szHeight / 3);
      ctx.moveTo(szLeft, szTop + (szHeight * 2) / 3);
      ctx.lineTo(szRight, szTop + (szHeight * 2) / 3);
      ctx.stroke();

      // Batting Sweet Spot Cursor (when user is batting)
      if (isUserBatting && phase !== 'GAME_OVER') {
        const aimScreenX = w * batAim.x;
        const aimScreenY = h * batAim.y;

        ctx.save();
        ctx.strokeStyle = isPowerSwing ? '#ef4444' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.fillStyle = isPowerSwing ? 'rgba(239, 68, 68, 0.2)' : 'rgba(56, 189, 248, 0.18)';

        // Oval Contact Zone
        const radiusX = (isPowerSwing ? 24 : 32) * (batter.contact / 80);
        const radiusY = (isPowerSwing ? 18 : 24) * (batter.contact / 80);

        ctx.beginPath();
        ctx.ellipse(aimScreenX, aimScreenY, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crosshair
        ctx.beginPath();
        ctx.moveTo(aimScreenX - 8, aimScreenY);
        ctx.lineTo(aimScreenX + 8, aimScreenY);
        ctx.moveTo(aimScreenX, aimScreenY - 8);
        ctx.lineTo(aimScreenX, aimScreenY + 8);
        ctx.stroke();

        // Label
        ctx.fillStyle = isPowerSwing ? '#f87171' : '#7dd3fc';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isPowerSwing ? 'POWER' : 'CONTACT', aimScreenX, aimScreenY + radiusY + 11);
        ctx.restore();
      }

      // --- 5. BALL PHYSICS & TRAIL ---
      if (ballState) {
        const ballScreenX = w * ballState.x;
        const ballScreenY = h * ballState.y;
        // z: 1 = far/pitcher, 0 = at plate, > 1 = high in sky
        const scale = Math.max(0.6, 2.2 - ballState.z * 1.4);
        const ballRadius = 6 * scale;

        // Ball Shadow on Ground
        const shadowY = h * (0.5 + (ballState.y - 0.5) * 0.8 + 0.05);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.ellipse(ballScreenX, shadowY, ballRadius * 1.1, ballRadius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ball Motion Trail
        if (ballState.trail && ballState.trail.length > 0) {
          ballState.trail.forEach((t) => {
            ctx.fillStyle = currentPitch ? `${currentPitch.color}44` : 'rgba(255, 255, 255, 0.3)';
            ctx.beginPath();
            ctx.arc(w * t.x, h * t.y, 4 * scale * t.alpha, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // The Baseball
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ballScreenX, ballScreenY, ballRadius, 0, Math.PI * 2);
        ctx.fill();

        // Red Seams
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = Math.max(1, 1.5 * scale);
        ctx.beginPath();
        ctx.arc(ballScreenX - ballRadius * 0.3, ballScreenY, ballRadius * 0.65, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ballScreenX + ballRadius * 0.3, ballScreenY, ballRadius * 0.65, Math.PI * 0.6, Math.PI * 1.4);
        ctx.stroke();

        // Pitch Indicator Tag
        if (phase === 'PITCHING' && currentPitch) {
          ctx.fillStyle = currentPitch.color;
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${currentPitch.nameKr} ${currentPitch.baseSpeed}km/h`, ballScreenX, ballScreenY - ballRadius - 6);
        }
      }

      // --- 6. ARCADE FLOATING BANNER / RESULT OVERLAY ---
      if (stadiumMessage) {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.roundRect(w * 0.2, h * 0.12, w * 0.6, 48, 10);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.font = '900 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(stadiumMessage, w * 0.5, h * 0.12 + 30);
        ctx.restore();
      }

      // Timing Quality Banner
      if (playResult && playResult.timing !== 'NONE') {
        const qualityColors: Record<TimingQuality, string> = {
          PERFECT: '#10b981',
          GREAT: '#06b6d4',
          GOOD: '#eab308',
          EARLY: '#f97316',
          LATE: '#ec4899',
          MISS: '#ef4444',
          NONE: '#ffffff',
        };

        const tColor = qualityColors[playResult.timing];
        ctx.save();
        ctx.fillStyle = tColor;
        ctx.font = '900 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 8;
        ctx.fillText(
          `${playResult.timing}! ${playResult.timingDeltaMs ? `(${playResult.timingDeltaMs > 0 ? '+' : ''}${playResult.timingDeltaMs}ms)` : ''}`,
          w * 0.5,
          h * 0.74
        );
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [
    phase,
    half,
    isUserBatting,
    batter,
    pitcher,
    currentPitch,
    ballState,
    batAim,
    isSwinging,
    isPowerSwing,
    swingProgress,
    playResult,
    runners,
    stadiumMessage,
  ]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[420px] sm:h-[480px] bg-slate-950 rounded-xl overflow-hidden shadow-2xl border border-slate-700/60 select-none touch-none"
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        className="w-full h-full cursor-crosshair block"
      />
    </div>
  );
};
