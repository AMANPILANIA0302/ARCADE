"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Undo2 } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

type Grid = number[][];

function emptyGrid(): Grid {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandom(grid: Grid): Grid {
  const copy = grid.map((r) => [...r]);
  const empties: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (copy[r][c] === 0) empties.push([r, c]);
    }
  }
  if (empties.length === 0) return copy;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  copy[r][c] = Math.random() < 0.9 ? 2 : 4;
  return copy;
}

function slideRowLeft(row: number[]): { next: number[]; gained: number; moved: boolean } {
  const filtered = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
      const merged = filtered[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(filtered[i]);
    }
  }
  while (out.length < 4) out.push(0);
  const moved = out.some((v, idx) => v !== row[idx]);
  return { next: out, gained, moved };
}

function rotateCW(grid: Grid): Grid {
  const res = emptyGrid();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      res[c][3 - r] = grid[r][c];
    }
  }
  return res;
}

function moveGrid(grid: Grid, dir: "left" | "right" | "up" | "down") {
  let g = grid.map((r) => [...r]);
  const turns = dir === "left" ? 0 : dir === "down" ? 1 : dir === "right" ? 2 : 3;
  for (let i = 0; i < turns; i++) g = rotateCW(g);

  let gained = 0;
  let moved = false;
  g = g.map((row) => {
    const res = slideRowLeft(row);
    gained += res.gained;
    if (res.moved) moved = true;
    return res.next;
  });

  const backTurns = (4 - turns) % 4;
  for (let i = 0; i < backTurns; i++) g = rotateCW(g);

  return { grid: g, gained, moved };
}

function hasMoves(grid: Grid): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) return true;
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_COLORS: Record<number, { bg: string; fg: string }> = {
  0: { bg: "#DCD5CD", fg: "transparent" },
  2: { bg: "#F9F5EF", fg: "#202033" },
  4: { bg: "#F5EAD4", fg: "#202033" },
  8: { bg: "#F9B277", fg: "#FFFFFF" },
  16: { bg: "#F78E5D", fg: "#FFFFFF" },
  32: { bg: "#F56A6A", fg: "#FFFFFF" },
  64: { bg: "#E65BD5", fg: "#FFFFFF" },
  128: { bg: "#FFD84D", fg: "#202033" },
  256: { bg: "#F5C83D", fg: "#202033" },
  512: { bg: "#45DDE0", fg: "#202033" },
  1024: { bg: "#7765E3", fg: "#FFFFFF" },
  2048: { bg: "#21A179", fg: "#FFFFFF" },
};

export function Game2048({
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [grid, setGrid] = useState<Grid>(() => addRandom(addRandom(emptyGrid())));
  const [prevState, setPrevState] = useState<{ grid: Grid; score: number } | null>(null);
  const [score, setScore] = useState(0);
  const [ended, setEnded] = useState(false);
  const [won2048, setWon2048] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setGrid(addRandom(addRandom(emptyGrid())));
    setPrevState(null);
    setScore(0);
    setEnded(false);
    setWon2048(false);
    onScoreChange(0);
  }, [restartSignal, onScoreChange]);

  const performMove = useCallback(
    (dir: "left" | "right" | "up" | "down") => {
      if (ended) return;
      const res = moveGrid(grid, dir);
      if (!res.moved) return;

      setPrevState({ grid, score });
      const nextGrid = addRandom(res.grid);
      const nextScore = score + res.gained;
      setGrid(nextGrid);
      setScore(nextScore);
      onScoreChange(nextScore);
      sound(res.gained > 0 ? "pop" : "click");

      if (!won2048 && nextGrid.flat().includes(2048)) {
        setWon2048(true);
        sound("win");
      }

      if (!hasMoves(nextGrid)) {
        setEnded(true);
        sound("lose");
        onGameOver(nextScore, {
          won: nextGrid.flat().some((v) => v >= 2048),
          label: `Highest Tile: ${Math.max(...nextGrid.flat())}`,
        });
      }
    },
    [ended, grid, score, onScoreChange, sound, won2048, onGameOver]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        performMove("left");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        performMove("right");
      } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        performMove("up");
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        performMove("down");
      } else if ((e.key === "z" || e.key === "Z") && prevState) {
        setGrid(prevState.grid);
        setScore(prevState.score);
        onScoreChange(prevState.score);
        setPrevState(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [performMove, prevState, onScoreChange]);

  const maxTile = Math.max(...grid.flat());

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-md mx-auto">
      <div className="flex items-center justify-between w-full px-1">
        <span className="px-3.5 py-1 rounded-full bg-[#E7F7F1] text-[#146C51] text-xs font-extrabold">
          Best Tile: {maxTile}
        </span>
        <button
          type="button"
          disabled={!prevState || ended}
          onClick={() => {
            if (!prevState) return;
            setGrid(prevState.grid);
            setScore(prevState.score);
            onScoreChange(prevState.score);
            setPrevState(null);
            sound("click");
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#D8D6EC] bg-white text-xs font-bold text-[#7765E3] disabled:opacity-40 cursor-pointer"
        >
          <Undo2 className="w-3.5 h-3.5" /> Undo
        </button>
      </div>

      {/* Board */}
      <div
        className="w-full max-w-[360px] p-3 rounded-3xl bg-[#BBADA0] border-4 border-[#202033] shadow-xl grid grid-cols-4 gap-2.5 select-none touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStartRef.current.x;
          const dy = t.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) performMove(dx > 0 ? "right" : "left");
          else performMove(dy > 0 ? "down" : "up");
        }}
      >
        {grid.flat().map((val, idx) => {
          const style = TILE_COLORS[val] ?? { bg: "#202033", fg: "#FFD84D" };
          return (
            <div
              key={idx}
              style={{ backgroundColor: style.bg, color: style.fg }}
              className={`aspect-square rounded-2xl flex items-center justify-center font-display font-bold shadow-inner transition-all duration-100 ${
                val >= 1024 ? "text-xl sm:text-2xl" : val >= 128 ? "text-2xl sm:text-3xl" : "text-3xl"
              }`}
            >
              {val > 0 ? val : ""}
            </div>
          );
        })}
      </div>

      {/* Mobile directional buttons */}
      <div className="grid grid-cols-3 gap-2 sm:hidden">
        <span />
        <button type="button" onClick={() => performMove("up")} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] font-bold">↑</button>
        <span />
        <button type="button" onClick={() => performMove("left")} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] font-bold">←</button>
        <button type="button" onClick={() => performMove("down")} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] font-bold">↓</button>
        <button type="button" onClick={() => performMove("right")} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] font-bold">→</button>
      </div>
    </div>
  );
}
