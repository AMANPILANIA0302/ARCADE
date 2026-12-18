import { GAMES } from "./games";
import { GameMeta, GamePlayRecord, StoredGameStats } from "./types";

export function getSuggestedGames(
  favorites: string[],
  history: GamePlayRecord[],
  stats: Record<string, StoredGameStats>,
  count = 8
): GameMeta[] {
  const categoryAffinity: Record<string, number> = {};

  for (const slug of favorites) {
    const game = GAMES.find((g) => g.slug === slug);
    if (game) categoryAffinity[game.category] = (categoryAffinity[game.category] ?? 0) + 3;
  }

  for (const rec of history.slice(0, 15)) {
    const game = GAMES.find((g) => g.slug === rec.slug);
    if (game) categoryAffinity[game.category] = (categoryAffinity[game.category] ?? 0) + 1.5;
  }

  const scored = GAMES.map((game) => {
    const isFav = favorites.includes(game.slug);
    const localPlays = stats[game.slug]?.plays ?? 0;
    const affinity = categoryAffinity[game.category] ?? 0;
    const noveltyBoost = localPlays === 0 ? 1.8 : 0.4;
    const favBoost = isFav ? 1.0 : 0;
    const popularityNorm = game.basePlays / 15000;
    const score = affinity + noveltyBoost + favBoost + popularityNorm + (game.rating - 4.5) * 2;
    return { game, score };
  });

  // Spread across distinct categories so suggestions always feel varied
  scored.sort((a, b) => b.score - a.score);
  const result: GameMeta[] = [];
  const catCounts: Record<string, number> = {};

  for (const { game } of scored) {
    if (result.length >= count) break;
    const c = catCounts[game.category] ?? 0;
    if (c < 2) {
      result.push(game);
      catCounts[game.category] = c + 1;
    }
  }

  for (const { game } of scored) {
    if (result.length >= count) break;
    if (!result.some((r) => r.slug === game.slug)) result.push(game);
  }

  return result;
}

export function getPopularGames(
  stats: Record<string, StoredGameStats>,
  count = 8
): GameMeta[] {
  return [...GAMES]
    .sort((a, b) => {
      const aTotal = a.basePlays + (stats[a.slug]?.plays ?? 0) * 120;
      const bTotal = b.basePlays + (stats[b.slug]?.plays ?? 0) * 120;
      return bTotal - aTotal;
    })
    .slice(0, count);
}

export function getTotalDisplayPlays(
  game: GameMeta,
  stats: Record<string, StoredGameStats>
): number {
  return game.basePlays + (stats[game.slug]?.plays ?? 0);
}

export function formatPlayCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return String(n);
}
