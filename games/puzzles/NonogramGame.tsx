"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Square, X } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

interface NonogramLevel {
  name: string;
  target: number[][];
}

const LEVELS: Record<"easy" | "medium" | "hard", NonogramLevel[]> = {
  easy: [
    {
      name: "Heart",
      target: [
        [0, 1, 0, 1, 0],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [0, 1, 1, 1, 0],
        [0, 0, 1, 0, 0],
      ],
    },
    {
      name: "Smile",
      target: [
        [0, 1, 0, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 0, 0, 0, 0],
        [1, 0, 0, 0, 1],
        [0, 1, 1, 1, 0],
      ],
    },
  ],
  medium: [
    {
      name: "House",
      target: [
        [0, 0, 1, 0, 0],
        [0, 1, 1, 1, 0],
        [1, 1, 1, 1, 1],
        [0, 1, 0, 1, 0],
        [0, 1, 1, 1, 0],
      ],
    },
    {
      name: "Anchor",
      target: [
        [0, 0, 1, 0, 0],
        [0, 1, 1, 1, 0],
        [0, 0, 1, 0, 0],
        [1, 0, 1, 0, 1],
        [0, 1, 1, 1, 0],
      ],
    },
  ],
  hard: [
    {
      name: "Arcade Invader",
      target: [
        [0, 1, 0, 0, 0, 1, 0],
        [0, 0, 1, 1, 1, 0, 0],
        [0, 1, 1, 1, 1, 1, 0],
        [1, 1, 0, 1, 0, 1, 1],
        [1, 1, 1, 1, 1, 1, 1],
        [1, 0, 1, 0, 1, 0, 1],
        [0, 0, 1, 0, 1, 0, 0],
      ],
    },
  ],
};

function computeClues(line: number[]): number[] {
  const runs: number[] = [];
  let run = 0;
  for (const v of line) {
    if (v === 1) run++;
    else if (run > 0) {
      runs.push(run);
      run = 0;
    }
  }
  if (run > 0) runs.push(run);
  return runs.length ? runs : [0];
}

export function NonogramGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = useMemo(() => {
    const arr = LEVELS[difficulty];
    return arr[levelIdx % arr.length];
  }, [difficulty, levelIdx]);

  const size = level.target.length;
  // 0 = empty, 1 = filled, 2 = cross
  const [grid, setGrid] = useState<number[][]>(() =>
    Array.from({ length: size }, () => Array(size).fill(0))
  );
  const [mode, setMode] = useState<"fill" | "cross">("fill");
  const [won, setWon] = useState(false);

  useEffect(() => {
    setGrid(Array.from({ length: size }, () => Array(size).fill(0)));
    setWon(false);
    onScoreChange(0);
  }, [level, restartSignal, size, onScoreChange]);

  const rowClues = useMemo(() => level.target.map((r) => computeClues(r)), [level]);
  const colClues = useMemo(
    () => Array.from({ length: size }, (_, c) => computeClues(level.target.map((r) => r[c]))),
    [level, size]
  );

  const toggleCell = (r: number, c: number, forceCross = false) => {
    if (paused || won) return;
    const action = forceCross ? "cross" : mode;
    const next = grid.map((row) => [...row]);
    if (action === "fill") {
      next[r][c] = next[r][c] === 1 ? 0 : 1;
      sound(next[r][c] === 1 ? "pop" : "click");
    } else {
      next[r][c] = next[r][c] === 2 ? 0 : 2;
      sound("click");
    }
    setGrid(next);

    let correctFilled = 0;
    let totalFilled = 0;
    let allMatch = true;
    for (let rr = 0; rr < size; rr++) {
      for (let cc = 0; cc < size; cc++) {
        const shouldFill = level.target[rr][cc] === 1;
        const isFill = next[rr][cc] === 1;
        if (shouldFill) totalFilled++;
        if (shouldFill && isFill) correctFilled++;
        if (shouldFill !== isFill) allMatch = false;
      }
    }
    onScoreChange(correctFilled * 20);
    if (allMatch) {
      const finalScore = totalFilled * 35 + 100;
      setWon(true);
      onScoreChange(finalScore);
      sound("win");
      onGameOver(finalScore, { won: true, label: `Revealed: ${level.name}!` });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "m" || e.key === "M") setMode((m) => (m === "fill" ? "cross" : "fill"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cellSz = size === 7 ? "w-9 h-9 sm:w-11 sm:h-11" : "w-11 h-11 sm:w-13 sm:h-13";

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setMode("fill")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
            mode === "fill"
              ? "bg-[#7765E3] text-white border-[#7765E3]"
              : "bg-white text-[#202033] border-[#D8D6EC]"
          }`}
        >
          <Square className="w-3.5 h-3.5 fill-current" /> Fill
        </button>
        <button
          type="button"
          onClick={() => setMode("cross")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
            mode === "cross"
              ? "bg-[#E54865] text-white border-[#E54865]"
              : "bg-white text-[#202033] border-[#D8D6EC]"
          }`}
        >
          <X className="w-3.5 h-3.5" /> Cross (×)
        </button>
        {won && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E7F7F1] text-[#1DA178] text-xs font-extrabold">
            <CheckCircle2 className="w-4 h-4" /> Art Revealed: {level.name}!
          </span>
        )}
      </div>

      {/* Grid with clues */}
      <div className={`overflow-x-auto max-w-full ${paused ? "opacity-40 blur-sm pointer-events-none" : ""}`}>
        <div
          className="inline-grid gap-1 items-end justify-items-center"
          style={{ gridTemplateColumns: `auto repeat(${size}, minmax(0, 1fr))` }}
        >
          {/* Top-left corner */}
          <div className="text-[10px] font-extrabold text-[#7765E3] px-2 pb-1">
            {size}×{size}
          </div>
          {colClues.map((clues, ci) => (
            <div key={ci} className="flex flex-col items-center justify-end pb-1 text-xs font-extrabold text-[#5C4BC9] leading-tight">
              {clues.map((n, ni) => (
                <span key={ni}>{n}</span>
              ))}
            </div>
          ))}

          {grid.map((row, r) => (
            <React.Fragment key={r}>
              <div className="flex items-center justify-end gap-1.5 pr-2 text-xs font-extrabold text-[#5C4BC9]">
                {rowClues[r].map((n, ni) => (
                  <span key={ni}>{n}</span>
                ))}
              </div>
              {row.map((cell, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => toggleCell(r, c)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    toggleCell(r, c, true);
                  }}
                  className={`${cellSz} rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${
                    cell === 1
                      ? won
                        ? "bg-[#E65BD5] border-[#202033] scale-[0.98]"
                        : "bg-[#7765E3] border-[#202033]"
                      : cell === 2
                      ? "bg-[#FFF0F3] border-[#F8B4C4] text-[#E54865]"
                      : "bg-white border-[#DCD9EE] hover:border-[#7765E3]"
                  }`}
                >
                  {cell === 2 && <X className="w-4 h-4 stroke-[3]" />}
                </button>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {LEVELS[difficulty].length > 1 && (
        <button
          type="button"
          onClick={() => setLevelIdx((l) => l + 1)}
          className="px-4 py-2 rounded-xl border border-[#D8D6EC] bg-white text-xs font-bold text-[#7765E3] hover:border-[#7765E3] cursor-pointer"
        >
          Switch Puzzle Art
        </button>
      )}
    </div>
  );
}
