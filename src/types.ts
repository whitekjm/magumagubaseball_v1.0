export type GamePhase =
  | 'TITLE'
  | 'READY'
  | 'PITCH_SELECT' // When user is pitching
  | 'PITCHING'
  | 'BATTING_WINDOW'
  | 'BALL_IN_PLAY'
  | 'AT_BAT_RESULT'
  | 'RUNNER_UPDATE'
  | 'INNING_TRANSITION'
  | 'GAME_OVER';

export type InningHalf = 'TOP' | 'BOTTOM';

export type PitchType = 'FASTBALL' | 'CURVEBALL' | 'SLIDER' | 'CHANGEUP';

export interface PitchConfig {
  type: PitchType;
  name: string;
  nameKr: string;
  baseSpeed: number; // km/h
  breakX: number; // horizontal movement (-1 left, +1 right)
  breakY: number; // vertical drop
  color: string;
}

export type HitType =
  | 'STRIKE_LOOKING'
  | 'STRIKE_SWINGING'
  | 'BALL'
  | 'FOUL'
  | 'GROUND_OUT'
  | 'FLY_OUT'
  | 'LINE_DRIVE_OUT'
  | 'SINGLE'
  | 'DOUBLE'
  | 'TRIPLE'
  | 'HOME_RUN';

export type TimingQuality = 'PERFECT' | 'GREAT' | 'GOOD' | 'EARLY' | 'LATE' | 'MISS' | 'NONE';

export type HitDirection = 'LEFT' | 'CENTER' | 'RIGHT';

export interface Player {
  id: string;
  name: string;
  number: number;
  position: string;
  contact: number; // 1-100
  power: number; // 1-100
  speed: number; // 1-100
  velocity: number; // 1-100 (for pitcher)
  control: number; // 1-100 (for pitcher)
  breaking: number; // 1-100 (for pitcher)
  avatarColor: string;
  skinTone: string;
  stats: {
    atBats: number;
    hits: number;
    homeRuns: number;
    rbi: number;
    strikeouts: number;
  };
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  color: string;
  accentColor: string;
  battingLineup: Player[];
  startingPitcher: Player;
}

export interface BaseRunners {
  first: Player | null;
  second: Player | null;
  third: Player | null;
}

export interface InningScore {
  top: number | null;
  bottom: number | null;
}

export interface BallPhysics {
  x: number; // 0 to 1 across screen width
  y: number; // 0 to 1 across screen height
  z: number; // altitude/depth (0 = at plate, 1 = at pitcher/high in air)
  vx: number;
  vy: number;
  vz: number;
  trail: { x: number; y: number; z: number; alpha: number }[];
}

export interface PlayResult {
  hitType: HitType;
  timing: TimingQuality;
  timingDeltaMs: number;
  message: string;
  subMessage?: string;
  runsScored: number;
  isOut: boolean;
  distanceMeters?: number;
  exitVelocityKmh?: number;
  scoringPlayers: string[];
}

export interface UserStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  totalRuns: number;
  totalHits: number;
  totalHomeRuns: number;
  highestScore: number;
  currentStreak: number;
  bestStreak: number;
}
