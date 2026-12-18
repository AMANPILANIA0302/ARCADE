"use client";

import React from "react";
import Link from "next/link";
import { Heart, Play, Star } from "lucide-react";
import { GameMeta } from "@/lib/types";
import { getCategoryBySlug } from "@/lib/games";
import { GameArtwork } from "@/components/artwork/GameArtwork";
import { useApp } from "@/components/providers/AppProvider";
import { formatPlayCount, getTotalDisplayPlays } from "@/lib/recommendations";

interface GameCardProps {
  game: GameMeta;
  showPlays?: boolean;
  compact?: boolean;
}

export function GameCard({ game, showPlays = false, compact = false }: GameCardProps) {
  const { isFavorite, toggleFavorite, stats, sound } = useApp();
  const fav = isFavorite(game.slug);
  const category = getCategoryBySlug(game.category);
  const plays = getTotalDisplayPlays(game, stats);
  const localBest = stats[game.slug]?.bestScore;

  return (
    <div className="arcade-card group relative flex flex-col overflow-hidden h-full">
      {/* Artwork link */}
      <Link
        href={`/game/${game.slug}`}
        onClick={() => sound("click")}
        className="relative block aspect-[16/10] w-full overflow-hidden"
        style={{ backgroundColor: game.bgTint }}
      >
        <div className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-105">
          <GameArtwork
            slug={game.slug}
            accent={game.accent}
            secondary={game.secondary}
            bgTint={game.bgTint}
          />
        </div>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {game.isNew && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#FFD84D] text-[#202033] shadow-sm border border-[#202033]/15">
              New
            </span>
          )}
          {localBest !== null && localBest !== undefined && localBest > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#202033]/80 text-white backdrop-blur-sm">
              Best {localBest}
            </span>
          )}
        </div>

        {/* Hover play overlay */}
        <div className="absolute inset-0 bg-[#202033]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-display font-bold text-sm text-white shadow-lg transform scale-90 group-hover:scale-100 transition-transform"
            style={{ backgroundColor: game.accent }}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Play
          </span>
        </div>
      </Link>

      {/* Favorite button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(game.slug);
          sound(fav ? "click" : "pop");
        }}
        aria-label={fav ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
        className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center border shadow-sm transition-all cursor-pointer ${
          fav
            ? "bg-[#FF5E7E] border-[#FF5E7E] text-white scale-105"
            : "bg-white/90 border-white/80 text-[#5C5C77] hover:text-[#FF5E7E] hover:scale-110"
        }`}
      >
        <Heart className={`w-4 h-4 ${fav ? "fill-current" : ""}`} />
      </button>

      {/* Meta body */}
      <div className={`flex-1 flex flex-col ${compact ? "p-3" : "p-3.5"}`}>
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/game/${game.slug}`}
            onClick={() => sound("click")}
            className="font-display font-bold text-[1.02rem] leading-tight hover:text-[#7765E3] transition-colors line-clamp-1"
            style={{ color: "var(--text)" }}
          >
            {game.title}
          </Link>
          <span
            className="inline-flex items-center gap-0.5 text-[11px] font-bold shrink-0"
            style={{ color: "var(--text-muted)" }}
          >
            <Star className="w-3 h-3 fill-[#FFD84D] text-[#F59E0B]" />
            {game.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 mt-auto pt-2">
          <Link
            href={`/categories/${game.category}`}
            className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full truncate transition hover:opacity-85"
            style={{
              backgroundColor: category?.accentSoft ?? "#F2F1FA",
              color: category?.accent ?? "#7765E3",
            }}
          >
            {category?.shortName ?? game.category}
          </Link>

          <span className="text-[11px] font-bold shrink-0" style={{ color: "var(--text-soft)" }}>
            {showPlays ? `${formatPlayCount(plays)} plays` : game.estimatedTime}
          </span>
        </div>
      </div>
    </div>
  );
}
