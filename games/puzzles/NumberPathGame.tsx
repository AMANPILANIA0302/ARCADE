"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Undo2 } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

interface PathLevel {
  rows: number;
  cols: number;
  // Ordered checkpoints [r, c] starting at 1..K
  checkpoints: [number, number][];
}

const LEVELS: Record<"easy" | "medium" | "hard", PathLevel> = {
  easy: {
    rows: 4,
    cols: 4,
    checkpoints: [
      [0, 0],
      [0, 3],
      [2, 2],
      [3, 0],
    ],
  },
  medium: {
    rows: 5,
    cols: 5,
    checkpoints: [
      [0, 0],
      [1, 3],
      [2, 1],
      [4, 4],
    ],
  },
  hard: {
    rows: 5,
    cols: 5,
    checkpoints: [
      [0, 2],
      [2, 0],
      [4, 2],
      [2, 4],
      [2, 2],
    ],
  },
};

export function NumberPathGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const level = LEVELS[difficulty];
  const totalCells = level.rows * level.cols;
  const [path, setPath] = useState<[number, number][]>([level.checkpoints[0]]);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setPath([level.checkpoints[0]]);
    setWon(false);
    onScoreChange(0);
  }, [level, restartSignal, onScoreChange]);

  const checkpointIndex = useCallback(
    (r: number, c: number) =>
      level.checkpoints.findIndex(([cr, cc]) => cr === r && cc === c),
    [level]
  );

  const tryStep = useCallback(
    (r: number, c: number) => {
      if (paused || won) return;
      if (r < 0 || c < 0 || r >= level.rows || c >= level.cols) return;

      const existingIdx = path.findIndex(([pr, pc]) => pr === r && pc === c);
      if (existingIdx !== -1) {
        // Click an earlier cell to trim back
        if (existingIdx < path.length - 1) {
          setPath(path.slice(0, existingIdx + 1));
          sound("click");
        }
        return;
      }

      const [lr, lc] = path[path.length - 1];
      const isAdj = Math.abs(lr - r) + Math.abs(lc - c) === 1;
      if (!isAdj) return;

      // Enforce ordered checkpoints
      const cpIdx = checkpointIndex(r, c);
      if (cpIdx > 0) {
        const prevCp = level.checkpoints[cpIdx - 1];
        const visitedPrev = path.some(([pr, pc]) => pr === prevCp[0] && pc === prevCp[1]);
        if (!visitedPrev) {
          sound("wrong");
          return;
        }
      }

      const next = [...path, [r, c] as [number, number]];
      setPath(next);
      sound("pop");
      onScoreChange(next.length * 15);

      if (next.length === totalCells) {
        const allCpHit = level.checkpoints.every(([cr, cc]) =>
          next.some(([pr, pc]) => pr === cr && pc === cc)
        );
        if (allCpHit) {
          const finalScore = totalCells * 25 + 100;
          setWon(true);
          onScoreChange(finalScore);
          sound("win");
          onGameOver(finalScore, { won: true, label: "Every Cell Connected!" });
        }
      }
    },
    [paused, won, level, path, checkpointIndex, sound, onScoreChange, totalCells, onGameOver]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || won) return;
      if (e.key === "z" || e.key === "Z") {
        if (path.length > 1) setPath((p) => p.slice(0, -1));
        return;
      }
      const [r, c] = path[path.length - 1];
      if (e.key === "ArrowUp" || e.key === "w") tryStep(r - 1, c);
      if (e.key === "ArrowDown" || e.key === "s") tryStep(r + 1, c);
      if (e.key === "ArrowLeft" || e.key === "a") tryStep(r, c - 1);
      if (e.key === "ArrowRight" || e.key === "d") tryStep(r, c + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused, won, path, tryStep]);

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-bold">
        <span className="px-3 py-1 rounded-full bg-[#EFEBFF] text-[#7765E3]">
          Filled: {path.length} / {totalCells}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#E7F7F1] text-[#146C51]">
          Visit 1 → {level.checkpoints.length} in order
        </span>
        {won && (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFD84D] text-[#202033]">
            <CheckCircle2 className="w-3.5 h-3.5" /> Path Complete!
          </span>
        )}
      </div>

      <div
        className="inline-grid gap-2 p-4 rounded-3xl bg-white border-3 border-[#202033] shadow-lg select-none"
        style={{ gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: level.rows }, (_, r) =>
          Array.from({ length: level.cols }, (_, c) => {
            const pIdx = path.findIndex(([pr, pc]) => pr === r && pc === c);
            const isHead = pIdx === path.length - 1;
            const cpIdx = checkpointIndex(r, c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => tryStep(r, c)}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 flex items-center justify-center font-display font-bold text-xl transition-all cursor-pointer ${
                  isHead
                    ? "bg-[#7765E3] border-[#202033] text-white scale-105 shadow-md"
                    : pIdx !== -1
                    ? "bg-[#B8AEF7] border-[#7765E3] text-[#202033]"
                    : cpIdx !== -1
                    ? "bg-[#FFD84D] border-[#202033] text-[#202033]"
                    : "bg-[#F6F5FC] border-[#DFDCF2] hover:border-[#7765E3]"
                }`}
              >
                {cpIdx !== -1 ? (
                  <span className="w-8 h-8 rounded-full bg-white text-[#202033] flex items-center justify-center text-sm font-black shadow-sm border border-[#202033]/20">
                    {cpIdx + 1}
                  </span>
                ) : pIdx !== -1 ? (
                  <span className="w-3 h-3 rounded-full bg-white/80" />
                ) : null}
              </button>
            );
          })
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          if (path.length > 1) {
            setPath((p) => p.slice(0, -1));
            sound("click");
          }
        }}
        disabled={path.length <= 1 || won}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D8D6EC] bg-white text-xs font-extrabold text-[#7765E3] disabled:opacity-40 cursor-pointer"
      >
        <Undo2 className="w-3.5 h-3.5" /> Undo Step
      </button>
    </div>
  );
}
