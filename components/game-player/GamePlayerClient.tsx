"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Heart,
  Keyboard,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Category, Difficulty, GameMeta } from "@/lib/types";
import { GAME_REGISTRY } from "@/games/registry";
import { useApp } from "@/components/providers/AppProvider";
import { getLeaderboardForGame } from "@/lib/storage";
import { GameCard } from "@/components/game-card/GameCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

interface Props {
  game: GameMeta;
  category: Category;
  related: GameMeta[];
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function GamePlayerClient({ game, category, related }: Props) {
  const {
    isFavorite,
    toggleFavorite,
    stats,
    recordScore,
    trackPlayStart,
    user,
    settings,
    updateSettings,
    sound,
  } = useApp();

  const GameComponent = GAME_REGISTRY[game.slug];
  const fav = isFavorite(game.slug);

  const [difficulty, setDifficulty] = useState<Difficulty>(
    game.defaultDifficulty ?? "medium"
  );
  const [score, setScore] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [restartSignal, setRestartSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [gameOverState, setGameOverState] = useState<{
    score: number;
    won?: boolean;
    label?: string;
    isNewBest?: boolean;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const startedTrackedRef = useRef(false);
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsedSec;

  const bestScore = stats[game.slug]?.bestScore ?? null;

  useEffect(() => {
    if (!startedTrackedRef.current) {
      startedTrackedRef.current = true;
      trackPlayStart(game.slug);
    }
  }, [game.slug, trackPlayStart]);

  useEffect(() => {
    if (paused || gameOverState) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [paused, gameOverState]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleRestart = useCallback(() => {
    setScore(0);
    setElapsedSec(0);
    setPaused(false);
    setGameOverState(null);
    setRestartSignal((n) => n + 1);
    sound("click");
  }, [sound]);

  const handleScoreChange = useCallback((next: number) => {
    setScore(next);
  }, []);

  const handleGameOver = useCallback(
    (finalScore: number, meta?: { won?: boolean; label?: string }) => {
      setScore(finalScore);
      const isNewBest = recordScore(
        game.slug,
        finalScore,
        game.difficulties ? difficulty : undefined,
        elapsedRef.current
      );
      setGameOverState({
        score: finalScore,
        won: meta?.won,
        label: meta?.label,
        isNewBest,
      });
    },
    [recordScore, game.slug, game.difficulties, difficulty]
  );

  const toggleFullscreen = () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      stageRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const leaderboard = useMemo(
    () => getLeaderboardForGame(game.slug, bestScore, user?.name ?? "You"),
    [game.slug, bestScore, user?.name]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-10 space-y-8">
      {/* Top breadcrumb & quick actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/categories/${category.slug}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border text-xs font-extrabold transition hover:border-[#7765E3]"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {category.shortName}
          </Link>

          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight truncate">
              {game.title}
            </h1>
            <p className="text-xs font-bold truncate" style={{ color: category.accent }}>
              {game.tagline}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            toggleFavorite(game.slug);
            sound(fav ? "click" : "pop");
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl border text-xs font-extrabold transition cursor-pointer ${
            fav
              ? "bg-[#FF5E7E] border-[#FF5E7E] text-white"
              : "hover:border-[#FF5E7E]"
          }`}
          style={
            fav
              ? undefined
              : {
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border)",
                  color: "var(--text)",
                }
          }
        >
          <Heart className={`w-4 h-4 ${fav ? "fill-current" : ""}`} />
          {fav ? "Favorited" : "Favorite"}
        </button>
      </div>

      {/* Main layout: Stage (primary focus) + Info sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div
            ref={stageRef}
            className="rounded-[2rem] border-2 overflow-hidden shadow-lg relative flex flex-col"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: `${category.accent}45`,
            }}
          >
            {/* Stage Toolbar */}
            <div
              className="px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3"
              style={{
                backgroundColor: category.accentSoft,
                borderColor: `${category.accent}25`,
              }}
            >
              {/* Live Score / Timer / Best */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                <span className="px-3 py-1.5 rounded-xl bg-white text-[#202033] shadow-sm inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: category.accent }} />
                  {game.scoreLabel}: <span className="font-display text-sm">{score}</span>
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-white/85 text-[#46465F] inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {formatTime(elapsedSec)}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-[#FFD84D]/45 text-[#78350F] inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  Best: {bestScore ?? 0}
                </span>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-1.5">
                {game.difficulties && (
                  <div className="flex items-center bg-white/80 rounded-xl p-0.5 mr-1">
                    {game.difficulties.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setDifficulty(d);
                          handleRestart();
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold capitalize transition cursor-pointer ${
                          difficulty === d
                            ? "text-white shadow-sm"
                            : "text-[#5C5C77] hover:text-[#202033]"
                        }`}
                        style={difficulty === d ? { backgroundColor: category.accent } : undefined}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                )}

                {game.supportsPause && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaused((p) => !p);
                      sound("click");
                    }}
                    aria-label={paused ? "Resume game" : "Pause game"}
                    className="w-9 h-9 rounded-xl bg-white text-[#202033] border border-[#202033]/10 flex items-center justify-center hover:border-[#7765E3] cursor-pointer"
                  >
                    {paused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Restart game"
                  className="w-9 h-9 rounded-xl bg-white text-[#202033] border border-[#202033]/10 flex items-center justify-center hover:border-[#7765E3] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                  aria-label={settings.soundEnabled ? "Mute sound" : "Unmute sound"}
                  className="w-9 h-9 rounded-xl bg-white text-[#202033] border border-[#202033]/10 flex items-center justify-center hover:border-[#7765E3] cursor-pointer"
                >
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#1DA178]" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-[#8585A1]" />
                  )}
                </button>

                {game.supportsFullscreen && (
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                    className="w-9 h-9 rounded-xl bg-white text-[#202033] border border-[#202033]/10 flex items-center justify-center hover:border-[#7765E3] cursor-pointer"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Active Gameplay Area */}
            <div
              className="relative flex-1 p-5 sm:p-8 flex items-center justify-center min-h-[430px]"
              style={{ backgroundColor: game.bgTint }}
            >
              {GameComponent ? (
                <GameComponent
                  difficulty={difficulty}
                  paused={paused}
                  muted={!settings.soundEnabled}
                  onScoreChange={handleScoreChange}
                  onGameOver={handleGameOver}
                  restartSignal={restartSignal}
                  sound={sound}
                />
              ) : (
                <p className="text-sm font-bold text-[#5C5C77]">
                  Game module loading...
                </p>
              )}

              {/* Paused overlay */}
              {paused && !gameOverState && (
                <div className="absolute inset-0 bg-[#202033]/45 backdrop-blur-xs flex items-center justify-center p-4 z-20">
                  <div className="rounded-3xl bg-white p-7 text-center shadow-2xl space-y-4 max-w-xs w-full animate-pop-in">
                    <h2 className="font-display text-2xl font-bold text-[#202033]">Paused</h2>
                    <button
                      type="button"
                      onClick={() => setPaused(false)}
                      className="w-full py-3 rounded-2xl bg-[#7765E3] hover:bg-[#6351D1] text-white font-display font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" /> Resume
                    </button>
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="w-full py-2.5 rounded-2xl border border-[#E4E2F3] text-xs font-extrabold text-[#5C5C77] cursor-pointer"
                    >
                      Restart Game
                    </button>
                  </div>
                </div>
              )}

              {/* Game Over / Win overlay */}
              {gameOverState && (
                <div className="absolute inset-0 bg-[#202033]/50 backdrop-blur-xs flex items-center justify-center p-4 z-20">
                  <div className="rounded-3xl bg-white p-7 text-center shadow-2xl space-y-4 max-w-sm w-full border-4 border-[#202033] animate-pop-in">
                    <div
                      className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-2xl shadow-md"
                      style={{ backgroundColor: gameOverState.won ? "#FFD84D" : "#EFEBFF" }}
                    >
                      {gameOverState.won ? "🏆" : "🎮"}
                    </div>
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#202033]">
                        {gameOverState.label ?? (gameOverState.won ? "You Won!" : "Game Over")}
                      </h2>
                      {gameOverState.isNewBest && (
                        <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-[#FFD84D] text-[#202033] text-[11px] font-extrabold uppercase">
                          New Personal Best!
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 text-center">
                      <div className="rounded-2xl bg-[#F5F4FD] p-3">
                        <p className="text-[10px] font-extrabold text-[#8585A1] uppercase">
                          {game.scoreLabel}
                        </p>
                        <p className="font-display text-2xl font-bold text-[#7765E3]">
                          {gameOverState.score}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#FFF6DB] p-3">
                        <p className="text-[10px] font-extrabold text-[#B45309] uppercase">Best</p>
                        <p className="font-display text-2xl font-bold text-[#202033]">
                          {Math.max(bestScore ?? 0, gameOverState.score)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="w-full py-3.5 rounded-2xl text-white font-display font-bold text-base shadow-lg transition hover:opacity-95 cursor-pointer flex items-center justify-center gap-2"
                      style={{ backgroundColor: category.accent }}
                    >
                      <RotateCcw className="w-4.5 h-4.5" /> Play Again
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description card */}
          <div
            className="rounded-3xl border p-5 sm:p-6 space-y-2"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold"
                style={{ backgroundColor: category.accentSoft, color: category.accent }}
              >
                <CategoryIcon name={category.iconName} className="w-3.5 h-3.5" />
                {category.name}
              </span>
              {game.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                  style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-muted)" }}
                >
                  #{tag}
                </span>
              ))}
            </div>
            <p className="text-sm leading-relaxed pt-1" style={{ color: "var(--text-muted)" }}>
              {game.description}
            </p>
          </div>
        </div>

        {/* Right Info Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Instructions */}
          <div
            className="rounded-3xl border p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
            }}
          >
            <h2 className="font-display text-lg font-bold">How to Play</h2>
            <ol className="space-y-2 text-sm" style={{ color: "var(--text-muted)" }}>
              {game.instructions.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span
                    className="w-5 h-5 rounded-full text-[11px] font-extrabold text-white flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: category.accent }}
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Controls */}
          <div
            className="rounded-3xl border p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
            }}
          >
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Keyboard className="w-4.5 h-4.5 text-[#7765E3]" /> Controls
            </h2>
            <div className="space-y-2">
              {game.controls.map((c) => (
                <div
                  key={c.key}
                  className="flex items-center justify-between gap-2 text-xs font-bold py-1.5 border-b last:border-0"
                  style={{ borderColor: "var(--border)" }}
                >
                  <kbd
                    className="px-2.5 py-1 rounded-lg border font-mono text-[11px]"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text)",
                    }}
                  >
                    {c.key}
                  </kbd>
                  <span style={{ color: "var(--text-muted)" }}>{c.action}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Leaderboard */}
          <div
            className="rounded-3xl border p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
            }}
          >
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Trophy className="w-4.5 h-4.5 text-[#F59E0B]" /> Top Scores
            </h2>
            <div className="space-y-2">
              {leaderboard.map((entry, i) => (
                <div
                  key={`${entry.player}-${i}`}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold ${
                    entry.isUser ? "bg-[#EFEBFF] text-[#5C4BC9] border border-[#7765E3]/40" : ""
                  }`}
                  style={
                    entry.isUser
                      ? undefined
                      : { backgroundColor: "var(--bg-subtle)", color: "var(--text)" }
                  }
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 font-extrabold opacity-60">#{i + 1}</span>
                    <span className="truncate">{entry.player}</span>
                  </div>
                  <span className="font-display font-bold text-sm">{entry.score}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px]" style={{ color: "var(--text-soft)" }}>
              Local scores saved in your browser. Ready for global Supabase leaderboards.
            </p>
          </div>
        </aside>
      </div>

      {/* Related Games */}
      <section className="space-y-5 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Related Games</h2>
          <Link
            href={`/categories/${category.slug}`}
            className="text-sm font-extrabold hover:underline"
            style={{ color: category.accent }}
          >
            More in {category.shortName} →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {related.map((g) => (
            <GameCard key={g.slug} game={g} />
          ))}
        </div>
      </section>
    </div>
  );
}
