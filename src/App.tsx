import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BallPhysics,
  BaseRunners,
  GamePhase,
  HitType,
  InningHalf,
  InningScore,
  PitchConfig,
  PitchType,
  Player,
  PlayResult,
  Team,
  UserStats,
} from './types';
import {
  AI_TEAM_DEFAULT,
  loadUserStats,
  PITCH_TYPES,
  saveUserStats,
  USER_TEAM_DEFAULT,
} from './data/baseballData';
import {
  advanceRunnersOnHit,
  calculateTimingQuality,
  isPitchInStrikeZone,
  resolveNoSwingPitch,
  resolveSwingHit,
  STRIKE_ZONE,
} from './game/baseballEngine';
import { soundManager } from './game/audio';
import { BaseballCanvas } from './components/BaseballCanvas';
import { Scoreboard } from './components/Scoreboard';
import { Controls } from './components/Controls';
import { MatchupBar } from './components/MatchupBar';
import { TitleScreen } from './components/TitleScreen';
import { ResultModal } from './components/ResultModal';

export default function App() {
  // Game Setup State
  const [stats, setStats] = useState<UserStats>(() => loadUserStats());
  const [userTeam] = useState<Team>(USER_TEAM_DEFAULT);
  const [aiTeam] = useState<Team>(AI_TEAM_DEFAULT);

  // Game Engine State
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [inning, setInning] = useState<number>(1);
  const [half, setHalf] = useState<InningHalf>('TOP');
  const [userScore, setUserScore] = useState<number>(0);
  const [aiScore, setAiScore] = useState<number>(0);
  const [userHits, setUserHits] = useState<number>(0);
  const [aiHits, setAiHits] = useState<number>(0);
  const [balls, setBalls] = useState<number>(0);
  const [strikes, setStrikes] = useState<number>(0);
  const [outs, setOuts] = useState<number>(0);
  const [runners, setRunners] = useState<BaseRunners>({ first: null, second: null, third: null });
  const [inningScores, setInningScores] = useState<InningScore[]>([
    { top: null, bottom: null },
    { top: null, bottom: null },
    { top: null, bottom: null },
  ]);

  // Lineup trackers
  const [userBatterIdx, setUserBatterIdx] = useState<number>(0);
  const [aiBatterIdx, setAiBatterIdx] = useState<number>(0);

  // Batting / Pitching Interaction State
  const [batAim, setBatAim] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.55 });
  const [isPowerSwing, setIsPowerSwing] = useState<boolean>(false);
  const [isSwinging, setIsSwinging] = useState<boolean>(false);
  const [swingProgress, setSwingProgress] = useState<number>(0);
  const [selectedPitch, setSelectedPitch] = useState<PitchType>('FASTBALL');
  const [currentPitch, setCurrentPitch] = useState<PitchConfig | null>(null);
  const [ballState, setBallState] = useState<BallPhysics | null>(null);
  const [playResult, setPlayResult] = useState<PlayResult | null>(null);
  const [stadiumMessage, setStadiumMessage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Refs for real-time animation loops & timing calculations
  const pitchAnimRef = useRef<number | null>(null);
  const pitchStartTimeRef = useRef<number>(0);
  const pitchDurationRef = useRef<number>(1000);
  const pitchTargetRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.55 });
  const hasSwungRef = useRef<boolean>(false);
  const isUserBatting = half === 'TOP';

  // Active Batter & Pitcher
  const currentBatter: Player = isUserBatting
    ? userTeam.battingLineup[userBatterIdx % userTeam.battingLineup.length]
    : aiTeam.battingLineup[aiBatterIdx % aiTeam.battingLineup.length];

  const currentPitcher: Player = isUserBatting ? aiTeam.startingPitcher : userTeam.startingPitcher;

  // Toggle Mute
  const handleToggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    soundManager.setMuted(next);
  }, [isMuted]);

  // Start / Reset a Fresh 3-Inning Game
  const startNewGame = useCallback(() => {
    setInning(1);
    setHalf('TOP');
    setUserScore(0);
    setAiScore(0);
    setUserHits(0);
    setAiHits(0);
    setBalls(0);
    setStrikes(0);
    setOuts(0);
    setRunners({ first: null, second: null, third: null });
    setInningScores([
      { top: null, bottom: null },
      { top: null, bottom: null },
      { top: null, bottom: null },
    ]);
    setUserBatterIdx(0);
    setAiBatterIdx(0);
    setPlayResult(null);
    setBallState(null);
    setStadiumMessage('1회 초 경기 시작! 플레이볼!');
    setPhase('READY');
  }, []);

  // Update Inning Box score table
  const addInningScore = useCallback((inn: number, h: InningHalf, deltaRuns: number) => {
    setInningScores((prev) => {
      const copy = [...prev];
      const idx = inn - 1;
      if (idx >= 0 && idx < 3) {
        if (h === 'TOP') {
          copy[idx] = { ...copy[idx], top: (copy[idx]?.top ?? 0) + deltaRuns };
        } else {
          copy[idx] = { ...copy[idx], bottom: (copy[idx]?.bottom ?? 0) + deltaRuns };
        }
      }
      return copy;
    });
  }, []);

  // Handle Game Over
  const triggerGameOver = useCallback(() => {
    setPhase('GAME_OVER');
    setBallState(null);

    // Update Career Stats
    setStats((prev) => {
      const isWin = userScore > aiScore;
      const isDraw = userScore === aiScore;
      const newStreak = isWin ? prev.currentStreak + 1 : 0;
      const updated: UserStats = {
        gamesPlayed: prev.gamesPlayed + 1,
        wins: isWin ? prev.wins + 1 : prev.wins,
        losses: !isWin && !isDraw ? prev.losses + 1 : prev.losses,
        draws: isDraw ? prev.draws + 1 : prev.draws,
        totalRuns: prev.totalRuns + userScore,
        totalHits: prev.totalHits + userHits,
        totalHomeRuns: prev.totalHomeRuns,
        highestScore: Math.max(prev.highestScore, userScore),
        currentStreak: newStreak,
        bestStreak: Math.max(prev.bestStreak, newStreak),
      };
      saveUserStats(updated);
      return updated;
    });
  }, [userScore, aiScore, userHits]);

  // Advance Half Inning or Next Inning
  const switchHalfInning = useCallback(() => {
    setBalls(0);
    setStrikes(0);
    setOuts(0);
    setRunners({ first: null, second: null, third: null });
    setPlayResult(null);
    setBallState(null);

    soundManager.playInningChange();

    if (half === 'TOP') {
      setHalf('BOTTOM');
      setStadiumMessage(`${inning}회 말 공수교대! 투구 준비!`);
      setPhase('READY');
    } else {
      if (inning >= 3) {
        triggerGameOver();
      } else {
        setInning((prev) => prev + 1);
        setHalf('TOP');
        setStadiumMessage(`${inning + 1}회 초 공격 시작!`);
        setPhase('READY');
      }
    }
  }, [half, inning, triggerGameOver]);

  // Apply Play Result to Game State
  const handlePlayOutcome = useCallback(
    (res: PlayResult) => {
      setPlayResult(res);
      setPhase('AT_BAT_RESULT');

      // Runs Scored Handling
      if (res.runsScored > 0) {
        if (isUserBatting) {
          setUserScore((prev) => prev + res.runsScored);
          addInningScore(inning, half, res.runsScored);
        } else {
          setAiScore((prev) => prev + res.runsScored);
          addInningScore(inning, half, res.runsScored);
        }
      }

      // Hit Types
      if (res.hitType === 'HOME_RUN') {
        soundManager.playHomeRun();
        setStadiumMessage(`💥 홈런! ${res.runsScored}점 획득! (${res.distanceMeters}M)`);
        if (isUserBatting) {
          setUserHits((prev) => prev + 1);
          setStats((prev) => {
            const next = { ...prev, totalHomeRuns: prev.totalHomeRuns + 1 };
            saveUserStats(next);
            return next;
          });
        } else {
          setAiHits((prev) => prev + 1);
        }
        setRunners(advanceRunnersOnHit('HOME_RUN', runners, currentBatter));
        setBalls(0);
        setStrikes(0);
        if (isUserBatting) setUserBatterIdx((prev) => prev + 1);
        else setAiBatterIdx((prev) => prev + 1);
        return;
      }

      if (res.hitType === 'TRIPLE' || res.hitType === 'DOUBLE' || res.hitType === 'SINGLE') {
        soundManager.playBatHit('GREAT');
        setStadiumMessage(res.message);
        if (isUserBatting) setUserHits((prev) => prev + 1);
        else setAiHits((prev) => prev + 1);

        setRunners(advanceRunnersOnHit(res.hitType, runners, currentBatter));
        setBalls(0);
        setStrikes(0);
        if (isUserBatting) setUserBatterIdx((prev) => prev + 1);
        else setAiBatterIdx((prev) => prev + 1);
        return;
      }

      if (res.hitType === 'FOUL') {
        soundManager.playBatHit('NORMAL');
        setStadiumMessage('파울!');
        setStrikes((prev) => (prev < 2 ? prev + 1 : prev));
        return;
      }

      if (res.hitType === 'FLY_OUT' || res.hitType === 'GROUND_OUT' || res.hitType === 'LINE_DRIVE_OUT') {
        soundManager.playOut();
        setStadiumMessage(res.message);
        const nextOuts = outs + 1;
        setOuts(nextOuts);
        setBalls(0);
        setStrikes(0);
        if (isUserBatting) setUserBatterIdx((prev) => prev + 1);
        else setAiBatterIdx((prev) => prev + 1);

        if (nextOuts >= 3) {
          setStadiumMessage('3아웃! 공수교대!');
        }
        return;
      }

      if (res.hitType === 'STRIKE_LOOKING' || res.hitType === 'STRIKE_SWINGING') {
        soundManager.playStrike();
        const nextStrikes = strikes + 1;
        if (nextStrikes >= 3) {
          soundManager.playOut();
          setStadiumMessage('삼진 아웃! (Strike Out!)');
          const nextOuts = outs + 1;
          setOuts(nextOuts);
          setBalls(0);
          setStrikes(0);
          if (isUserBatting) setUserBatterIdx((prev) => prev + 1);
          else setAiBatterIdx((prev) => prev + 1);

          if (nextOuts >= 3) {
            setStadiumMessage('3아웃! 공수교대!');
          }
        } else {
          setStrikes(nextStrikes);
          setStadiumMessage(`스트라이크! (${nextStrikes}S)`);
        }
        return;
      }

      if (res.hitType === 'BALL') {
        soundManager.playBall();
        const nextBalls = balls + 1;
        if (nextBalls >= 4) {
          setStadiumMessage('볼넷! 1루 출루!');
          // Advance runners on Walk
          setRunners((prev) => {
            if (prev.first && prev.second && prev.third) {
              // Forced run score
              if (isUserBatting) {
                setUserScore((s) => s + 1);
                addInningScore(inning, half, 1);
              } else {
                setAiScore((s) => s + 1);
                addInningScore(inning, half, 1);
              }
              return { first: currentBatter, second: prev.first, third: prev.second };
            }
            if (prev.first && prev.second) {
              return { first: currentBatter, second: prev.first, third: prev.second };
            }
            if (prev.first) {
              return { first: currentBatter, second: prev.first, third: prev.third };
            }
            return { ...prev, first: currentBatter };
          });
          setBalls(0);
          setStrikes(0);
          if (isUserBatting) setUserBatterIdx((prev) => prev + 1);
          else setAiBatterIdx((prev) => prev + 1);
        } else {
          setBalls(nextBalls);
          setStadiumMessage(`볼! (${nextBalls}B)`);
        }
      }
    },
    [
      isUserBatting,
      inning,
      half,
      runners,
      currentBatter,
      outs,
      strikes,
      balls,
      addInningScore,
    ]
  );

  // Pitch Launch Engine (Physics animation from pitcher to plate)
  const launchPitch = useCallback(
    (pitch: PitchConfig, targetX: number, targetY: number) => {
      setCurrentPitch(pitch);
      hasSwungRef.current = false;
      pitchTargetRef.current = { x: targetX, y: targetY };

      // Calculate speed-based duration (e.g. 150km/h = ~750ms, 120km/h = ~950ms)
      const durationMs = 1250 - (pitch.baseSpeed / 160) * 500;
      pitchDurationRef.current = durationMs;
      pitchStartTimeRef.current = performance.now();

      soundManager.playPitch();
      setPhase('PITCHING');
      setStadiumMessage(null);
      setPlayResult(null);

      const startX = 0.5;
      const startY = 0.50; // Pitcher mound height
      const startZ = 1.0;

      const trails: { x: number; y: number; z: number; alpha: number }[] = [];

      const animatePitch = (now: number) => {
        const elapsed = now - pitchStartTimeRef.current;
        const progress = Math.min(1, elapsed / durationMs);

        // Calculate break curve based on pitch type
        const breakFactor = Math.sin(progress * Math.PI);
        const currentX = startX + (targetX - startX) * progress + pitch.breakX * 0.12 * breakFactor;
        const currentY = startY + (targetY - startY) * progress + pitch.breakY * 0.15 * breakFactor;
        const currentZ = startZ * (1 - progress);

        // Update trail
        trails.push({ x: currentX, y: currentY, z: currentZ, alpha: 1 });
        if (trails.length > 8) trails.shift();
        trails.forEach((t) => (t.alpha *= 0.82));

        setBallState({
          x: currentX,
          y: currentY,
          z: currentZ,
          vx: 0,
          vy: 0,
          vz: 0,
          trail: [...trails],
        });

        // AI Batting Decision (When User is Pitching / Defense)
        if (!isUserBatting && !hasSwungRef.current && progress >= 0.78 && progress <= 0.88) {
          const inZone = isPitchInStrikeZone(targetX, targetY);
          const aiSwingChance = inZone ? 0.72 : 0.28;

          if (Math.random() < aiSwingChance) {
            hasSwungRef.current = true;
            // Execute AI swing
            const aiDelta = (Math.random() - 0.5) * 120;
            const aiAimX = targetX + (Math.random() - 0.5) * 0.08;
            const aiAimY = targetY + (Math.random() - 0.5) * 0.08;

            const res = resolveSwingHit(
              aiDelta,
              aiAimX,
              aiAimY,
              targetX,
              targetY,
              currentBatter,
              currentPitcher,
              pitch,
              false,
              outs,
              runners
            );

            // Animate swing
            setIsSwinging(true);
            setSwingProgress(0);
            setTimeout(() => {
              setIsSwinging(false);
              handlePlayOutcome(res);
            }, 300);
            return;
          }
        }

        // Ball reached plate without swing
        if (progress >= 1) {
          if (!hasSwungRef.current) {
            const noSwingRes = resolveNoSwingPitch(targetX, targetY);
            handlePlayOutcome({
              hitType: noSwingRes.hitType,
              timing: 'NONE',
              timingDeltaMs: 0,
              message: noSwingRes.message,
              runsScored: 0,
              isOut: false,
              scoringPlayers: [],
            });
          }
          return;
        }

        pitchAnimRef.current = requestAnimationFrame(animatePitch);
      };

      pitchAnimRef.current = requestAnimationFrame(animatePitch);
    },
    [isUserBatting, currentBatter, currentPitcher, outs, runners, handlePlayOutcome]
  );

  // User Swing Action (When User is Batting / Offense)
  const handleUserSwing = useCallback(() => {
    if (!isUserBatting || hasSwungRef.current || !currentPitch) return;
    if (phase !== 'PITCHING' && phase !== 'BATTING_WINDOW') return;

    hasSwungRef.current = true;
    const now = performance.now();
    const elapsed = now - pitchStartTimeRef.current;
    const arrivalTime = pitchDurationRef.current;
    const timingDeltaMs = Math.round(elapsed - arrivalTime);

    // Cancel pitch animation loop
    if (pitchAnimRef.current) {
      cancelAnimationFrame(pitchAnimRef.current);
    }

    // Trigger Swing Animation
    setIsSwinging(true);
    setSwingProgress(0);

    const startTime = performance.now();
    const animSwing = (time: number) => {
      const sp = Math.min(1, (time - startTime) / 220);
      setSwingProgress(sp);
      if (sp < 1) {
        requestAnimationFrame(animSwing);
      } else {
        setTimeout(() => setIsSwinging(false), 80);
      }
    };
    requestAnimationFrame(animSwing);

    // Resolve Hit
    const res = resolveSwingHit(
      timingDeltaMs,
      batAim.x,
      batAim.y,
      pitchTargetRef.current.x,
      pitchTargetRef.current.y,
      currentBatter,
      currentPitcher,
      currentPitch,
      isPowerSwing,
      outs,
      runners
    );

    if (res.hitType === 'STRIKE_SWINGING') {
      soundManager.playSwingMiss();
    } else {
      const q = res.timing === 'PERFECT' ? 'PERFECT' : res.timing === 'GREAT' ? 'GREAT' : 'NORMAL';
      soundManager.playBatHit(q);
    }

    handlePlayOutcome(res);
  }, [
    isUserBatting,
    currentPitch,
    phase,
    batAim,
    currentBatter,
    currentPitcher,
    isPowerSwing,
    outs,
    runners,
    handlePlayOutcome,
  ]);

  // User Throw Pitch Action (When User is Pitching / Defense)
  const handleUserThrowPitch = useCallback(() => {
    if (isUserBatting || phase === 'PITCHING' || phase === 'BATTING_WINDOW') return;

    const pitchConfig = PITCH_TYPES[selectedPitch];
    // Pitch Target with minor control jitter based on pitcher control rating
    const jitter = (100 - currentPitcher.control) * 0.001;
    const targetX = batAim.x + (Math.random() - 0.5) * jitter;
    const targetY = batAim.y + (Math.random() - 0.5) * jitter;

    launchPitch(pitchConfig, targetX, targetY);
  }, [isUserBatting, phase, selectedPitch, currentPitcher, batAim, launchPitch]);

  // AI Pitch Launch (When User is Batting)
  const triggerAiPitch = useCallback(() => {
    if (!isUserBatting) return;

    // AI Pitch Selection Strategy
    const pitchKeys = Object.keys(PITCH_TYPES) as PitchType[];
    let chosenPitchKey: PitchType = 'FASTBALL';

    if (strikes === 2 && Math.random() < 0.6) {
      chosenPitchKey = Math.random() < 0.5 ? 'CURVEBALL' : 'SLIDER';
    } else if (balls === 3 && Math.random() < 0.75) {
      chosenPitchKey = 'FASTBALL'; // Throw strike
    } else {
      chosenPitchKey = pitchKeys[Math.floor(Math.random() * pitchKeys.length)];
    }

    const pitchConfig = PITCH_TYPES[chosenPitchKey];

    // Target Strike Zone or Edge
    const targetInZone = Math.random() < 0.7;
    let tx = 0.5;
    let ty = 0.55;

    if (targetInZone) {
      tx = STRIKE_ZONE.minX + 0.03 + Math.random() * (STRIKE_ZONE.maxX - STRIKE_ZONE.minX - 0.06);
      ty = STRIKE_ZONE.minY + 0.03 + Math.random() * (STRIKE_ZONE.maxY - STRIKE_ZONE.minY - 0.06);
    } else {
      // Intentionally near edge or ball
      tx = Math.random() < 0.5 ? STRIKE_ZONE.minX - 0.06 : STRIKE_ZONE.maxX + 0.06;
      ty = Math.random() < 0.5 ? STRIKE_ZONE.minY - 0.06 : STRIKE_ZONE.maxY + 0.06;
    }

    launchPitch(pitchConfig, tx, ty);
  }, [isUserBatting, strikes, balls, launchPitch]);

  // Ready / Next Turn Trigger
  const handleNextReady = useCallback(() => {
    if (phase === 'INNING_TRANSITION') {
      switchHalfInning();
      return;
    }

    if (outs >= 3) {
      switchHalfInning();
      return;
    }

    setPlayResult(null);
    setBallState(null);

    if (isUserBatting) {
      triggerAiPitch();
    } else {
      setPhase('READY');
      setStadiumMessage('구종을 선택하고 투구하세요!');
    }
  }, [phase, outs, isUserBatting, switchHalfInning, triggerAiPitch]);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default spacebar page scrolling
      if (e.code === 'Space') {
        e.preventDefault();
      }

      if (phase === 'TITLE') {
        if (e.code === 'Space' || e.code === 'Enter') {
          startNewGame();
        }
        return;
      }

      if (phase === 'GAME_OVER') {
        if (e.code === 'Space' || e.code === 'Enter') {
          startNewGame();
        }
        return;
      }

      if (phase === 'READY' || phase === 'AT_BAT_RESULT' || phase === 'INNING_TRANSITION') {
        if (e.code === 'Space' || e.code === 'Enter') {
          handleNextReady();
        }
        return;
      }

      // In Game Controls
      if (e.code === 'Space') {
        if (isUserBatting) {
          handleUserSwing();
        } else {
          handleUserThrowPitch();
        }
      }

      if (e.code === 'KeyS' && isUserBatting) {
        setIsPowerSwing((prev) => !prev);
      }

      // Batting Aim Movement (A / D / W / S or Arrows)
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        setBatAim((prev) => ({ ...prev, x: Math.max(0.32, prev.x - 0.04) }));
      }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        setBatAim((prev) => ({ ...prev, x: Math.min(0.68, prev.x + 0.04) }));
      }
      if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        setBatAim((prev) => ({ ...prev, y: Math.max(0.38, prev.y - 0.04) }));
      }
      if (e.code === 'ArrowDown') {
        setBatAim((prev) => ({ ...prev, y: Math.min(0.72, prev.y + 0.04) }));
      }

      // Pitch selection (1, 2, 3, 4)
      if (!isUserBatting) {
        if (e.code === 'Digit1') setSelectedPitch('FASTBALL');
        if (e.code === 'Digit2') setSelectedPitch('CURVEBALL');
        if (e.code === 'Digit3') setSelectedPitch('SLIDER');
        if (e.code === 'Digit4') setSelectedPitch('CHANGEUP');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    phase,
    isUserBatting,
    startNewGame,
    handleNextReady,
    handleUserSwing,
    handleUserThrowPitch,
  ]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-start p-2 sm:p-4 md:p-6 select-none font-sans">
      <div className="w-full max-w-4xl flex flex-col gap-3">
        {/* Title Screen View */}
        {phase === 'TITLE' ? (
          <TitleScreen stats={stats} onStartGame={startNewGame} />
        ) : (
          <>
            {/* 1. Scoreboard & Count Lights */}
            <Scoreboard
              userTeam={userTeam}
              aiTeam={aiTeam}
              inning={inning}
              half={half}
              inningScores={inningScores}
              userScore={userScore}
              aiScore={aiScore}
              userHits={userHits}
              aiHits={aiHits}
              balls={balls}
              strikes={strikes}
              outs={outs}
              runners={runners}
              isMuted={isMuted}
              onToggleMute={handleToggleMute}
            />

            {/* 2. Active Batter vs Pitcher Matchup Card */}
            <MatchupBar
              batter={currentBatter}
              pitcher={currentPitcher}
              battingTeam={isUserBatting ? userTeam : aiTeam}
              pitchingTeam={isUserBatting ? aiTeam : userTeam}
              isUserBatting={isUserBatting}
            />

            {/* 3. 2.5D Baseball Canvas Field & Pitch/Bat View */}
            <BaseballCanvas
              phase={phase}
              half={half}
              isUserBatting={isUserBatting}
              batter={currentBatter}
              pitcher={currentPitcher}
              currentPitch={currentPitch}
              ballState={ballState}
              batAim={batAim}
              onAimChange={(x, y) => setBatAim({ x, y })}
              isSwinging={isSwinging}
              isPowerSwing={isPowerSwing}
              swingProgress={swingProgress}
              playResult={playResult}
              runners={runners}
              stadiumMessage={stadiumMessage}
            />

            {/* 4. Controls & Input Actions */}
            <Controls
              phase={phase}
              isUserBatting={isUserBatting}
              isPowerSwing={isPowerSwing}
              onTogglePowerSwing={() => setIsPowerSwing((prev) => !prev)}
              onSwing={handleUserSwing}
              selectedPitch={selectedPitch}
              onSelectPitch={(p) => setSelectedPitch(p)}
              onThrowPitch={handleUserThrowPitch}
              batAim={batAim}
              onAimChange={(x, y) => setBatAim({ x, y })}
              onNextReady={handleNextReady}
            />
          </>
        )}

        {/* 5. Game Over / Match Results Modal */}
        {phase === 'GAME_OVER' && (
          <ResultModal
            userTeam={userTeam}
            aiTeam={aiTeam}
            userScore={userScore}
            aiScore={aiScore}
            userHits={userHits}
            aiHits={aiHits}
            inningScores={inningScores}
            stats={stats}
            onPlayAgain={startNewGame}
            onGoToTitle={() => setPhase('TITLE')}
          />
        )}
      </div>
    </main>
  );
}
