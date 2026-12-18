export type CategorySlug =
  | "maths-puzzles"
  | "math-arena"
  | "memory-lab"
  | "strategy-zone"
  | "retro-arcade"
  | "action-racing";

export type Difficulty = "easy" | "medium" | "hard";

export type Language = "en" | "es" | "fr" | "de";

export type ThemeMode = "light" | "dark";

export type AnimationMode = "full" | "reduced";

export interface Category {
  slug: CategorySlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  personality: string;
  accent: string;
  accentSoft: string;
  secondary: string;
  badgeText: string;
  iconName: string;
  targetCount: number;
}

export interface GameMeta {
  slug: string;
  title: string;
  category: CategorySlug;
  tagline: string;
  description: string;
  instructions: string[];
  controls: { key: string; action: string }[];
  difficulties?: Difficulty[];
  defaultDifficulty?: Difficulty;
  supportsPause: boolean;
  supportsFullscreen: boolean;
  scoreLabel: string;
  scoreDirection: "high" | "low";
  estimatedTime: string;
  isNew?: boolean;
  isFeatured?: boolean;
  featuredOrder?: number;
  basePlays: number;
  rating: number;
  accent: string;
  secondary: string;
  bgTint: string;
  tags: string[];
  relatedSlugs: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  avatarEmoji: string;
  provider: "email" | "google" | "guest";
  joinedAt: string;
  bio?: string;
}

export interface UserSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  musicEnabled: boolean;
  animations: AnimationMode;
  language: Language;
  saveHistory: boolean;
  showRecommendations: boolean;
}

export interface GamePlayRecord {
  slug: string;
  score: number;
  difficulty?: Difficulty;
  durationSec: number;
  playedAt: string;
}

export interface StoredGameStats {
  bestScore: number | null;
  plays: number;
  totalTimeSec: number;
  lastPlayedAt: string;
}

export interface LeaderboardEntry {
  player: string;
  score: number;
  isUser?: boolean;
  difficulty?: Difficulty;
  date: string;
}

export interface GameComponentProps {
  difficulty: Difficulty;
  paused: boolean;
  muted: boolean;
  onScoreChange: (score: number) => void;
  onGameOver: (finalScore: number, meta?: { won?: boolean; label?: string }) => void;
  onStatusChange?: (status: "idle" | "playing" | "paused" | "ended") => void;
  restartSignal: number;
  sound: (type: SoundType) => void;
}

export type SoundType =
  | "click"
  | "pop"
  | "correct"
  | "wrong"
  | "win"
  | "lose"
  | "flip"
  | "match"
  | "shoot"
  | "explode"
  | "eat"
  | "bounce"
  | "jump"
  | "coin"
  | "tone0"
  | "tone1"
  | "tone2"
  | "tone3";
