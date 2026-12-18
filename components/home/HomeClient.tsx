"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Flame, Sparkles, TrendingUp, Compass } from "lucide-react";
import { FeaturedSlideshow } from "@/components/slideshow/FeaturedSlideshow";
import { GameCard } from "@/components/game-card/GameCard";
import { CategoryCard } from "@/components/category-card/CategoryCard";
import { CATEGORIES, GAMES, getNewGames, getGameBySlug } from "@/lib/games";
import { getPopularGames, getSuggestedGames } from "@/lib/recommendations";
import { useApp } from "@/components/providers/AppProvider";
import { t } from "@/lib/i18n";

export function HomeClient() {
  const { favorites, history, stats, settings } = useApp();
  const dict = t(settings.language);

  const suggested = useMemo(
    () => getSuggestedGames(favorites, history, stats, 8),
    [favorites, history, stats]
  );

  const newGames = useMemo(() => getNewGames(), []);

  const popular = useMemo(() => getPopularGames(stats, 8), [stats]);

  const recentlyPlayed = useMemo(() => {
    const seen = new Set<string>();
    const list = [];
    for (const rec of history) {
      if (seen.has(rec.slug)) continue;
      const g = getGameBySlug(rec.slug);
      if (g) {
        seen.add(rec.slug);
        list.push(g);
      }
      if (list.length >= 4) break;
    }
    return list;
  }, [history]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-14">
      {/* Section 1: Featured Games Slideshow */}
      <FeaturedSlideshow />

      {/* Quick Continue Playing Strip (when user has history) */}
      {recentlyPlayed.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#7765E3]" />
              Jump Back In
            </h2>
            <Link
              href="/profile"
              className="text-sm font-bold text-[#7765E3] hover:underline inline-flex items-center gap-1"
            >
              History <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyPlayed.map((game) => (
              <GameCard key={game.slug} game={game} compact />
            ))}
          </div>
        </section>
      )}

      {/* Section 2: Suggested Games */}
      {settings.showRecommendations && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-2xl bg-[#7765E3]/12 text-[#7765E3] flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </span>
                {dict.suggestedTitle}
              </h2>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                {dict.suggestedSubtitle}
              </p>
            </div>
            <Link
              href="/categories"
              className="text-sm font-extrabold text-[#7765E3] inline-flex items-center gap-1 hover:translate-x-0.5 transition-transform"
            >
              {dict.viewAll} ({GAMES.length})
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {suggested.map((game) => (
              <GameCard key={game.slug} game={game} />
            ))}
          </div>
        </section>
      )}

      {/* Section 3: New Games */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl bg-[#FFD84D]/35 text-[#B45309] flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </span>
              {dict.newTitle}
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              {dict.newSubtitle}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {newGames.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      </section>

      {/* Section 4: Popular Games */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl bg-[#E65BD5]/15 text-[#E65BD5] flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </span>
              {dict.popularTitle}
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              {dict.popularSubtitle}
            </p>
          </div>
          <Link
            href="/categories?sort=popular"
            className="text-sm font-extrabold text-[#E65BD5] inline-flex items-center gap-1 hover:translate-x-0.5 transition-transform"
          >
            {dict.viewAll}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popular.map((game) => (
            <GameCard key={game.slug} game={game} showPlays />
          ))}
        </div>
      </section>

      {/* Section 5: Explore Categories */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#45DDE0]/20 text-[#0F9DA1]">
            <Compass className="w-3.5 h-3.5" />
            Six Distinct Worlds
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            {dict.exploreCategories}
          </h2>
          <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
            {dict.exploreCategoriesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </section>

      {/* Growing library banner */}
      <section
        className="rounded-3xl border p-6 sm:p-8 arcade-dot-bg flex flex-col md:flex-row items-center justify-between gap-6"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border)",
        }}
      >
        <div className="space-y-2 max-w-xl">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#7765E3]">
            Roadmap · Building to 100+ Games
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-bold">
            Every single card is 100% playable right now
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            No dead placeholders or fake links. We start with{" "}
            <strong style={{ color: "var(--text)" }}>{GAMES.length} handcrafted games</strong>{" "}
            across all 6 gaming worlds, engineered with custom visuals, Web Audio SFX, keyboard &amp; touch controls.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/categories/retro-arcade"
            className="px-5 py-3 rounded-2xl bg-[#7765E3] hover:bg-[#6351D1] text-white font-display font-bold text-sm shadow-md shadow-[#7765E3]/25 transition"
          >
            Enter Retro Arcade
          </Link>
          <Link
            href="/categories/maths-puzzles"
            className="px-5 py-3 rounded-2xl border font-display font-bold text-sm transition hover:border-[#7765E3]"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            Try Maths Puzzles
          </Link>
        </div>
      </section>
    </div>
  );
}
