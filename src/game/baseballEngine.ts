import {
  BaseRunners,
  HitDirection,
  HitType,
  PitchConfig,
  Player,
  PlayResult,
  TimingQuality,
} from '../types';

export interface StrikeZoneBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export const STRIKE_ZONE: StrikeZoneBounds = {
  minX: 0.38,
  maxX: 0.62,
  minY: 0.42,
  maxY: 0.68,
};

export function isPitchInStrikeZone(targetX: number, targetY: number): boolean {
  return (
    targetX >= STRIKE_ZONE.minX &&
    targetX <= STRIKE_ZONE.maxX &&
    targetY >= STRIKE_ZONE.minY &&
    targetY <= STRIKE_ZONE.maxY
  );
}

export function calculateTimingQuality(deltaMs: number): TimingQuality {
  const absDelta = Math.abs(deltaMs);
  if (absDelta <= 38) return 'PERFECT';
  if (absDelta <= 85) return 'GREAT';
  if (absDelta <= 145) return 'GOOD';
  if (deltaMs < -145 && deltaMs > -260) return 'EARLY';
  if (deltaMs > 145 && deltaMs < 260) return 'LATE';
  return 'MISS';
}

export function resolveSwingHit(
  timingDeltaMs: number,
  aimX: number,
  aimY: number,
  ballTargetX: number,
  ballTargetY: number,
  batter: Player,
  pitcher: Player,
  pitch: PitchConfig,
  isPowerSwing: boolean,
  currentOuts: number,
  runners: BaseRunners
): PlayResult {
  const timing = calculateTimingQuality(timingDeltaMs);

  // Distance between bat aim center and actual ball location at home plate
  const aimDist = Math.hypot(aimX - ballTargetX, aimY - ballTargetY);
  const contactRadius = (isPowerSwing ? 0.11 : 0.16) * (batter.contact / 80);

  // If swing was completely missed in timing or too far off cursor
  if (timing === 'MISS' || aimDist > contactRadius * 1.6) {
    return {
      hitType: 'STRIKE_SWINGING',
      timing: 'MISS',
      timingDeltaMs,
      message: '헛스윙! 스트라이크!',
      subMessage: '타이밍을 맞추세요!',
      runsScored: 0,
      isOut: false,
      scoringPlayers: [],
    };
  }

  // Calculate Contact Quality Score (0 to 100)
  let timingScore = 0;
  if (timing === 'PERFECT') timingScore = 100;
  else if (timing === 'GREAT') timingScore = 80;
  else if (timing === 'GOOD') timingScore = 60;
  else if (timing === 'EARLY') timingScore = 35;
  else if (timing === 'LATE') timingScore = 35;

  const precisionScore = Math.max(0, 100 - (aimDist / contactRadius) * 60);
  const batterSkill = (batter.contact * 0.6 + batter.power * 0.4);
  const pitcherSkill = (pitcher.velocity * 0.4 + pitcher.breaking * 0.3 + pitcher.control * 0.3);

  // Composite Hit Score
  const totalHitScore =
    timingScore * 0.45 +
    precisionScore * 0.35 +
    (batterSkill - pitcherSkill) * 0.2 +
    (Math.random() * 12 - 6);

  // Exit velocity and launch angle calculation
  const baseExitVelo = 120 + (batter.power / 100) * 45 + (isPowerSwing ? 12 : 0);
  const exitVelocity = Math.round(baseExitVelo * (totalHitScore / 100));

  // Determine hit direction (Pull vs Push vs Center)
  let direction: HitDirection = 'CENTER';
  if (timingDeltaMs < -40 || aimX > ballTargetX + 0.04) {
    direction = 'LEFT'; // Pull for righty
  } else if (timingDeltaMs > 40 || aimX < ballTargetX - 0.04) {
    direction = 'RIGHT'; // Push
  }

  // Check for Foul Ball
  if (
    (timing === 'EARLY' && Math.random() < 0.65) ||
    (timing === 'LATE' && Math.random() < 0.65) ||
    (aimDist > contactRadius * 1.1 && Math.random() < 0.5)
  ) {
    return {
      hitType: 'FOUL',
      timing,
      timingDeltaMs,
      message: '파울!',
      subMessage: '아슬아슬한 파울볼',
      runsScored: 0,
      isOut: false,
      exitVelocityKmh: exitVelocity,
      scoringPlayers: [],
    };
  }

  // Home Run!
  if (totalHitScore >= 84 && (timing === 'PERFECT' || (timing === 'GREAT' && batter.power >= 80))) {
    const distance = Math.round(115 + (batter.power / 100) * 25 + Math.random() * 15);
    const { runsScored, scoringPlayers } = calculateRunsScored('HOME_RUN', runners, batter);
    return {
      hitType: 'HOME_RUN',
      timing,
      timingDeltaMs,
      message: '홈런! 대형 홈런!! 💥⚾',
      subMessage: `${distance}M 장외 초대형 아치!`,
      runsScored,
      isOut: false,
      distanceMeters: distance,
      exitVelocityKmh: Math.max(155, exitVelocity + 15),
      scoringPlayers,
    };
  }

  // Triple
  if (totalHitScore >= 76 && batter.speed >= 75) {
    const { runsScored, scoringPlayers } = calculateRunsScored('TRIPLE', runners, batter);
    return {
      hitType: 'TRIPLE',
      timing,
      timingDeltaMs,
      message: '3루타! 좌중간을 완전히 가릅니다!',
      subMessage: '빠른 발로 3루까지 안착!',
      runsScored,
      isOut: false,
      exitVelocityKmh: exitVelocity,
      scoringPlayers,
    };
  }

  // Double
  if (totalHitScore >= 68) {
    const { runsScored, scoringPlayers } = calculateRunsScored('DOUBLE', runners, batter);
    return {
      hitType: 'DOUBLE',
      timing,
      timingDeltaMs,
      message: '2루타! 깔끔한 장타!',
      subMessage: '외야 펜스 앞까지 뻗어나가는 타구!',
      runsScored,
      isOut: false,
      exitVelocityKmh: exitVelocity,
      scoringPlayers,
    };
  }

  // Single
  if (totalHitScore >= 50) {
    const { runsScored, scoringPlayers } = calculateRunsScored('SINGLE', runners, batter);
    return {
      hitType: 'SINGLE',
      timing,
      timingDeltaMs,
      message: '안타! 깔끔한 1루타!',
      subMessage: '내야를 꿰뚫는 깨끗한 안타!',
      runsScored,
      isOut: false,
      exitVelocityKmh: exitVelocity,
      scoringPlayers,
    };
  }

  // Sacrifice Fly Out or Out
  if (totalHitScore >= 38) {
    // Check if sacrifice fly can score from 3rd base with < 2 outs
    if (currentOuts < 2 && runners.third) {
      return {
        hitType: 'FLY_OUT',
        timing,
        timingDeltaMs,
        message: '외야 플라이 아웃! (희생플라이 득점!)',
        subMessage: '3루 주자 홈인 태그업 성공!',
        runsScored: 1,
        isOut: true,
        exitVelocityKmh: exitVelocity,
        scoringPlayers: [runners.third.name],
      };
    }
    return {
      hitType: 'FLY_OUT',
      timing,
      timingDeltaMs,
      message: '외야수 뜬공 아웃!',
      subMessage: '외야수가 침착하게 포구합니다.',
      runsScored: 0,
      isOut: true,
      exitVelocityKmh: exitVelocity,
      scoringPlayers: [],
    };
  }

  // Ground Out
  return {
    hitType: 'GROUND_OUT',
    timing,
    timingDeltaMs,
    message: '내야 땅볼 아웃!',
    subMessage: '유격수가 잡아 1루 송구 아웃!',
    runsScored: 0,
    isOut: true,
    exitVelocityKmh: exitVelocity,
    scoringPlayers: [],
  };
}

export function resolveNoSwingPitch(
  targetX: number,
  targetY: number
): { hitType: 'STRIKE_LOOKING' | 'BALL'; message: string } {
  const inZone = isPitchInStrikeZone(targetX, targetY);
  if (inZone) {
    return {
      hitType: 'STRIKE_LOOKING',
      message: '루킹 스트라이크!',
    };
  }
  return {
    hitType: 'BALL',
    message: '볼!',
  };
}

export function calculateRunsScored(
  hitType: 'SINGLE' | 'DOUBLE' | 'TRIPLE' | 'HOME_RUN',
  runners: BaseRunners,
  batter: Player
): { runsScored: number; scoringPlayers: string[] } {
  let runs = 0;
  const scoring: string[] = [];

  if (hitType === 'HOME_RUN') {
    if (runners.third) {
      runs++;
      scoring.push(runners.third.name);
    }
    if (runners.second) {
      runs++;
      scoring.push(runners.second.name);
    }
    if (runners.first) {
      runs++;
      scoring.push(runners.first.name);
    }
    runs++;
    scoring.push(batter.name);
  } else if (hitType === 'TRIPLE') {
    if (runners.third) {
      runs++;
      scoring.push(runners.third.name);
    }
    if (runners.second) {
      runs++;
      scoring.push(runners.second.name);
    }
    if (runners.first) {
      runs++;
      scoring.push(runners.first.name);
    }
  } else if (hitType === 'DOUBLE') {
    if (runners.third) {
      runs++;
      scoring.push(runners.third.name);
    }
    if (runners.second) {
      runs++;
      scoring.push(runners.second.name);
    }
    if (runners.first) {
      // 1st runner scores if high speed
      if (runners.first.speed >= 80) {
        runs++;
        scoring.push(runners.first.name);
      }
    }
  } else if (hitType === 'SINGLE') {
    if (runners.third) {
      runs++;
      scoring.push(runners.third.name);
    }
    if (runners.second && runners.second.speed >= 65) {
      runs++;
      scoring.push(runners.second.name);
    }
  }

  return { runsScored: runs, scoringPlayers: scoring };
}

export function advanceRunnersOnHit(
  hitType: 'SINGLE' | 'DOUBLE' | 'TRIPLE' | 'HOME_RUN',
  currentRunners: BaseRunners,
  batter: Player
): BaseRunners {
  if (hitType === 'HOME_RUN') {
    return { first: null, second: null, third: null };
  }

  if (hitType === 'TRIPLE') {
    return { first: null, second: null, third: batter };
  }

  if (hitType === 'DOUBLE') {
    const thirdRunner = currentRunners.first && currentRunners.first.speed < 80 ? currentRunners.first : null;
    return {
      first: null,
      second: batter,
      third: thirdRunner,
    };
  }

  if (hitType === 'SINGLE') {
    const secondRunner = currentRunners.first;
    const thirdRunner = currentRunners.second && currentRunners.second.speed < 65 ? currentRunners.second : null;
    return {
      first: batter,
      second: secondRunner,
      third: thirdRunner,
    };
  }

  return currentRunners;
}
