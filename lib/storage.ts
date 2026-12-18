import {
  Difficulty,
  GamePlayRecord,
  LeaderboardEntry,
  StoredGameStats,
  UserProfile,
  UserSettings,
} from "./types";
import { getGameBySlug } from "./games";

const KEYS = {
  settings: "arcadehub:settings:v1",
  user: "arcadehub:user:v1",
  favorites: "arcadehub:favorites:v1",
  stats: "arcadehub:stats:v1",
  history: "arcadehub:history:v1",
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "light",
  soundEnabled: true,
  musicEnabled: false,
  animations: "full",
  language: "en",
  saveHistory: true,
  showRecommendations: true,
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function safeRead<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-mode errors
  }
}

export function loadSettings(): UserSettings {
  return { ...DEFAULT_SETTINGS, ...safeRead<Partial<UserSettings>>(KEYS.settings, {}) };
}

export function saveSettings(settings: UserSettings) {
  safeWrite(KEYS.settings, settings);
}

export function loadUser(): UserProfile | null {
  return safeRead<UserProfile | null>(KEYS.user, null);
}

export function saveUser(user: UserProfile | null) {
  if (!canUseStorage()) return;
  if (!user) {
    window.localStorage.removeItem(KEYS.user);
    return;
  }
  safeWrite(KEYS.user, user);
}

export function loadFavorites(): string[] {
  return safeRead<string[]>(KEYS.favorites, []);
}

export function saveFavorites(favorites: string[]) {
  safeWrite(KEYS.favorites, favorites);
}

export function loadAllStats(): Record<string, StoredGameStats> {
  return safeRead<Record<string, StoredGameStats>>(KEYS.stats, {});
}

export function saveAllStats(stats: Record<string, StoredGameStats>) {
  safeWrite(KEYS.stats, stats);
}

export function loadHistory(): GamePlayRecord[] {
  return safeRead<GamePlayRecord[]>(KEYS.history, []);
}

export function saveHistory(history: GamePlayRecord[]) {
  safeWrite(KEYS.history, history.slice(0, 60));
}

export function recordGameResult(
  slug: string,
  score: number,
  difficulty: Difficulty | undefined,
  durationSec: number,
  saveToHistory = true
): { stats: Record<string, StoredGameStats>; history: GamePlayRecord[]; isNewBest: boolean } {
  const game = getGameBySlug(slug);
  const all = loadAllStats();
  const prev = all[slug] ?? {
    bestScore: null,
    plays: 0,
    totalTimeSec: 0,
    lastPlayedAt: new Date().toISOString(),
  };

  let isNewBest = false;
  let nextBest = prev.bestScore;
  if (score > 0 || prev.bestScore === null) {
    if (prev.bestScore === null) {
      nextBest = score;
      isNewBest = score > 0;
    } else if (game?.scoreDirection === "low") {
      if (score < prev.bestScore) {
        nextBest = score;
        isNewBest = true;
      }
    } else if (score > prev.bestScore) {
      nextBest = score;
      isNewBest = true;
    }
  }

  all[slug] = {
    bestScore: nextBest,
    plays: prev.plays + 1,
    totalTimeSec: prev.totalTimeSec + Math.max(0, Math.round(durationSec)),
    lastPlayedAt: new Date().toISOString(),
  };
  saveAllStats(all);

  let history = loadHistory();
  if (saveToHistory) {
    history = [
      {
        slug,
        score,
        difficulty,
        durationSec: Math.max(1, Math.round(durationSec)),
        playedAt: new Date().toISOString(),
      },
      ...history,
    ].slice(0, 60);
    saveHistory(history);
  }

  return { stats: all, history, isNewBest };
}

export function incrementGamePlayCount(slug: string): Record<string, StoredGameStats> {
  const all = loadAllStats();
  const prev = all[slug] ?? {
    bestScore: null,
    plays: 0,
    totalTimeSec: 0,
    lastPlayedAt: new Date().toISOString(),
  };
  all[slug] = {
    ...prev,
    plays: prev.plays + 1,
    lastPlayedAt: new Date().toISOString(),
  };
  saveAllStats(all);
  return all;
}

export function clearUserGameData() {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(KEYS.favorites);
  window.localStorage.removeItem(KEYS.stats);
  window.localStorage.removeItem(KEYS.history);
}

export function exportUserDataJson(): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      settings: loadSettings(),
      user: loadUser(),
      favorites: loadFavorites(),
      stats: loadAllStats(),
      history: loadHistory(),
    },
    null,
    2
  );
}

const RIVAL_NAMES = [
  "PixelFox",
  "NovaByte",
  "MintSpark",
  "TurboKai",
  "StarLogic",
  "RetroMina",
  "CipherLeo",
  "GlitchSam",
];

function hashSlug(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function getLeaderboardForGame(
  slug: string,
  userBest: number | null,
  userName: string
): LeaderboardEntry[] {
  const seed = hashSlug(slug);
  const game = getGameBySlug(slug);
  const scale =
    slug === "simon-says" || slug === "number-memory"
      ? 1
      : slug === "2048"
      ? 400
      : slug === "reversi"
      ? 4
      : 100;

  const baseEntries: LeaderboardEntry[] = RIVAL_NAMES.slice(0, 5).map((name, idx) => {
    const pick = RIVAL_NAMES[(seed + idx * 3) % RIVAL_NAMES.length];
    const score =
      slug === "reversi"
        ? 48 - idx * 4
        : slug === "simon-says" || slug === "number-memory"
        ? 15 - idx * 2 + (seed % 3)
        : (14 - idx * 2) * scale + ((seed * (idx + 2)) % (scale * 2));
    return {
      player: pick || name,
      score,
      date: `${idx + 1}d ago`,
    };
  });

  if (userBest !== null && userBest > 0) {
    baseEntries.push({
      player: userName || "You",
      score: userBest,
      isUser: true,
      date: "Best",
    });
  }

  return baseEntries
    .sort((a, b) =>
      game?.scoreDirection === "low" ? a.score - b.score : b.score - a.score
    )
    .slice(0, 6);
}
