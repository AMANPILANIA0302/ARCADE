"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Clock, Gamepad2, Heart, LogIn, LogOut, Trophy } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { GAMES, getGameBySlug } from "@/lib/games";
import { GameCard } from "@/components/game-card/GameCard";

export default function ProfilePage() {
  const { user, logout, openAuthModal, favorites, stats, history } = useApp();

  const favoriteGames = useMemo(
    () =>
      favorites
        .map((s) => getGameBySlug(s))
        .filter((g): g is NonNullable<typeof g> => Boolean(g)),
    [favorites]
  );

  const totalPlays = useMemo(
    () => Object.values(stats).reduce((sum, s) => sum + s.plays, 0),
    [stats]
  );

  const uniquePlayed = useMemo(
    () => Object.keys(stats).filter((k) => stats[k].plays > 0).length,
    [stats]
  );

  const totalTimeMin = useMemo(
    () => Math.round(Object.values(stats).reduce((sum, s) => sum + s.totalTimeSec, 0) / 60),
    [stats]
  );

  const bestScores = useMemo(
    () =>
      Object.entries(stats)
        .filter(([, s]) => s.bestScore !== null && s.bestScore > 0)
        .map(([slug, s]) => ({ game: getGameBySlug(slug), stats: s }))
        .filter((item): item is { game: NonNullable<typeof item.game>; stats: typeof item.stats } => Boolean(item.game))
        .sort((a, b) => (b.stats.bestScore ?? 0) - (a.stats.bestScore ?? 0)),
    [stats]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
      {/* Profile Hero */}
      <section
        className="rounded-[2rem] border p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-md border-4 border-white"
            style={{ backgroundColor: user?.avatarColor ?? "#7765E3" }}
          >
            {user?.avatarEmoji ?? "👾"}
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold">
              {user ? user.name : "Guest Explorer"}
            </h1>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              {user ? `${user.email} · Signed in (${user.provider})` : "Playing locally — sign in to personalize your ArcadeHub ID."}
            </p>
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border font-bold text-sm hover:border-[#E54865] hover:text-[#E54865] transition cursor-pointer"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal("login")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#7765E3] hover:bg-[#6351D1] text-white font-display font-bold shadow-md cursor-pointer"
          >
            <LogIn className="w-4 h-4" /> Sign In / Register
          </button>
        )}
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Plays", value: totalPlays, icon: Gamepad2, color: "#7765E3", bg: "#EFEBFF" },
          { label: "Games Explored", value: `${uniquePlayed}/${GAMES.length}`, icon: Trophy, color: "#F59E0B", bg: "#FFF6DB" },
          { label: "Favorites", value: favoriteGames.length, icon: Heart, color: "#FF5E7E", bg: "#FFE8EC" },
          { label: "Minutes Played", value: totalTimeMin, icon: Clock, color: "#1DA178", bg: "#E7F7F1" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="rounded-3xl border p-5 space-y-2"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
          >
            <span className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: bg, color }}>
              <Icon className="w-5 h-5" />
            </span>
            <p className="font-display text-3xl font-bold">{value}</p>
            <p className="text-xs font-bold" style={{ color: "var(--text-soft)" }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Favorites */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#FF5E7E]" /> Favorite Games
        </h2>
        {favoriteGames.length === 0 ? (
          <div
            className="rounded-3xl border p-8 text-center space-y-3"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
          >
            <p className="text-sm font-bold" style={{ color: "var(--text-muted)" }}>
              No favorites saved yet. Tap the heart icon on any game card to pin it here!
            </p>
            <Link href="/categories" className="inline-block px-5 py-2 rounded-xl bg-[#7765E3] text-white text-xs font-bold">
              Browse Games
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favoriteGames.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
          </div>
        )}
      </section>

      {/* Personal Bests & History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          className="rounded-3xl border p-6 space-y-4"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
        >
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#F59E0B]" /> Personal Best Scores
          </h2>
          {bestScores.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Finish a game to start recording your personal bests!
            </p>
          ) : (
            <div className="space-y-2">
              {bestScores.slice(0, 10).map(({ game, stats: s }) => (
                <Link
                  key={game.slug}
                  href={`/game/${game.slug}`}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl transition hover:scale-[1.01]"
                  style={{ backgroundColor: "var(--bg-subtle)" }}
                >
                  <div>
                    <p className="font-bold text-sm">{game.title}</p>
                    <p className="text-[11px]" style={{ color: "var(--text-soft)" }}>
                      {s.plays} play{s.plays === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="font-display font-bold text-lg text-[#7765E3]">
                    {s.bestScore}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section
          className="rounded-3xl border p-6 space-y-4"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
        >
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#7765E3]" /> Recent Activity
          </h2>
          {history.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Your game history will appear here automatically.
            </p>
          ) : (
            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {history.slice(0, 12).map((rec, i) => {
                const g = getGameBySlug(rec.slug);
                if (!g) return null;
                return (
                  <Link
                    key={`${rec.slug}-${rec.playedAt}-${i}`}
                    href={`/game/${rec.slug}`}
                    className="flex items-center justify-between px-4 py-2.5 rounded-2xl"
                    style={{ backgroundColor: "var(--bg-subtle)" }}
                  >
                    <div>
                      <p className="font-bold text-sm">{g.title}</p>
                      <p className="text-[11px]" style={{ color: "var(--text-soft)" }}>
                        {rec.difficulty ? `${rec.difficulty} · ` : ""}{rec.durationSec}s
                      </p>
                    </div>
                    <span className="font-display font-bold text-base text-[#1DA178]">
                      {rec.score}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
