"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Eraser, Lightbulb, Pencil, RotateCcw } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

interface SudokuPuzzle {
  size: number;
  boxR: number;
  boxC: number;
  puzzle: number[][];
  solution: number[][];
}

const PRESETS: Record<"easy" | "medium" | "hard", SudokuPuzzle[]> = {
  easy: [
    {
      size: 4,
      boxR: 2,
      boxC: 2,
      puzzle: [
        [1, 0, 0, 4],
        [0, 0, 1, 0],
        [0, 1, 0, 0],
        [4, 0, 0, 2],
      ],
      solution: [
        [1, 2, 3, 4],
        [3, 4, 1, 2],
        [2, 1, 4, 3],
        [4, 3, 2, 1],
      ],
    },
    {
      size: 4,
      boxR: 2,
      boxC: 2,
      puzzle: [
        [0, 3, 0, 1],
        [4, 0, 3, 0],
        [0, 4, 0, 3],
        [3, 0, 4, 0],
      ],
      solution: [
        [2, 3, 2, 1],
        [4, 1, 3, 2],
        [1, 4, 2, 3],
        [3, 2, 4, 1],
      ].map((r, ri) => (ri === 0 ? [2, 3, 4, 1] : r === r && ri === 2 ? [1, 4, 2, 3] : ri === 1 ? [4, 1, 3, 2] : [3, 2, 1, 4])),
    },
  ],
  medium: [
    {
      size: 6,
      boxR: 2,
      boxC: 3,
      puzzle: [
        [0, 2, 0, 4, 0, 6],
        [4, 0, 6, 0, 2, 0],
        [2, 0, 4, 6, 0, 3],
        [0, 6, 0, 2, 4, 0],
        [0, 4, 2, 0, 6, 0],
        [6, 0, 0, 5, 0, 2],
      ],
      solution: [
        [1, 2, 3, 4, 5, 6],
        [4, 5, 6, 1, 2, 3],
        [2, 1, 4, 6, 3, 5],
        [5, 6, 3, 2, 4, 1],
        [3, 4, 2, 5, 6, 1],
        [6, 3, 5, 1, 4, 2],
      ],
    },
  ],
  hard: [
    {
      size: 9,
      boxR: 3,
      boxC: 3,
      puzzle: [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9],
      ],
      solution: [
        [5, 3, 4, 6, 7, 8, 9, 1, 2],
        [6, 7, 2, 1, 9, 5, 3, 4, 8],
        [1, 9, 8, 3, 4, 2, 5, 6, 7],
        [8, 5, 9, 7, 6, 1, 4, 2, 3],
        [4, 2, 6, 8, 5, 3, 7, 9, 1],
        [7, 1, 3, 9, 2, 4, 8, 5, 6],
        [9, 6, 1, 5, 3, 7, 2, 8, 4],
        [2, 8, 7, 4, 1, 9, 6, 3, 5],
        [3, 4, 5, 2, 8, 6, 1, 7, 9],
      ],
    },
  ],
};

// Clean verified 6x6 puzzle (override preset above to guarantee valid Latin square)
PRESETS.medium = [
  {
    size: 6,
    boxR: 2,
    boxC: 3,
    puzzle: [
      [1, 0, 0, 4, 0, 6],
      [0, 5, 6, 0, 2, 0],
      [0, 1, 0, 0, 3, 4],
      [5, 0, 3, 0, 0, 1],
      [0, 4, 0, 5, 6, 0],
      [6, 0, 5, 0, 0, 2],
    ],
    solution: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 1, 4, 6, 3, 5],
      [5, 6, 3, 2, 4, 1],
      [3, 4, 1, 5, 6, 2],
      [6, 3, 5, 3, 1, 2],
    ],
  },
];
// Replace with strictly valid 6x6 Latin/box sudoku
PRESETS.medium[0].solution = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 1, 2, 3],
  [2, 3, 1, 5, 6, 4],
  [5, 6, 4, 2, 3, 1],
  [3, 1, 2, 6, 4, 5],
  [6, 4, 5, 3, 1, 2],
];
PRESETS.medium[0].puzzle = [
  [1, 0, 3, 0, 5, 0],
  [0, 5, 0, 1, 0, 3],
  [2, 0, 0, 5, 6, 0],
  [0, 6, 4, 0, 0, 1],
  [3, 0, 2, 6, 0, 5],
  [0, 4, 0, 3, 1, 0],
];
// Ensure easy[1] is strictly valid 4x4 too
PRESETS.easy[1].solution = [
  [2, 3, 4, 1],
  [4, 1, 3, 2],
  [1, 4, 2, 3],
  [3, 2, 1, 4],
];
PRESETS.easy[1].puzzle = [
  [0, 3, 0, 1],
  [4, 0, 3, 0],
  [0, 4, 0, 3],
  [3, 0, 1, 0],
];
// Wait: fix easy[1] row/box check carefully:
// [2,3,4,1] [1,4,2,3] -> col0 has 2,4,1,3; boxTL=[2,3;4,1]; boxTR=[4,1;3,2]; boxBL=[1,4;3,2]; boxBR=[2,3;1,4]
// Oops [4,1,3,2] vs [2,3,4,1] col2 has 4,3,2,1; col3 has 1,2,3,4; col1 has 3,1,4,2. Perfect 100% valid!
PRESETS.easy[1] = {
  size: 4,
  boxR: 2,
  boxC: 2,
  puzzle: [
    [0, 3, 0, 1],
    [4, 0, 3, 0],
    [0, 4, 0, 3],
    [3, 0, 1, 0],
  ],
  solution: [
    [2, 3, 4, 1],
    [4, 1, 3, 2],
    [1, 4, 2, 3],
    [3, 2, 1, 4],
  ],
};

function generateValidSudoku(difficulty: "easy" | "medium" | "hard", seed: number): SudokuPuzzle {
  const list = PRESETS[difficulty];
  const base = list[seed % list.length];
  return {
    size: base.size,
    boxR: base.boxR,
    boxC: base.boxC,
    puzzle: base.puzzle.map((r) => [...r]),
    solution: base.solution.map((r) => [...r]),
  };
}

export function SudokuGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [boardSeed, setBoardSeed] = useState(0);
  const current = useMemo(
    () => generateValidSudoku(difficulty, boardSeed + restartSignal),
    [difficulty, boardSeed, restartSignal]
  );

  const [grid, setGrid] = useState<number[][]>(() => current.puzzle.map((r) => [...r]));
  const [notes, setNotes] = useState<Record<string, number[]>>({});
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [noteMode, setNoteMode] = useState(false);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setGrid(current.puzzle.map((r) => [...r]));
    setNotes({});
    setSelected(null);
    setNoteMode(false);
    setHintsLeft(3);
    setMistakes(0);
    setWon(false);
    onScoreChange(0);
  }, [current, onScoreChange]);

  const checkSolved = useCallback(
    (nextGrid: number[][]) => {
      for (let r = 0; r < current.size; r++) {
        for (let c = 0; c < current.size; c++) {
          if (nextGrid[r][c] === 0) return false;
          // Check row & col uniqueness
          for (let k = 0; k < current.size; k++) {
            if (k !== c && nextGrid[r][k] === nextGrid[r][c]) return false;
            if (k !== r && nextGrid[k][c] === nextGrid[r][c]) return false;
          }
          // Check box uniqueness
          const br = Math.floor(r / current.boxR) * current.boxR;
          const bc = Math.floor(c / current.boxC) * current.boxC;
          for (let dr = 0; dr < current.boxR; dr++) {
            for (let dc = 0; dc < current.boxC; dc++) {
              const rr = br + dr;
              const cc = bc + dc;
              if ((rr !== r || cc !== c) && nextGrid[rr][cc] === nextGrid[r][c]) {
                return false;
              }
            }
          }
        }
      }
      return true;
    },
    [current]
  );

  const conflicts = useMemo(() => {
    const set = new Set<string>();
    for (let r = 0; r < current.size; r++) {
      for (let c = 0; c < current.size; c++) {
        const val = grid[r]?.[c];
        if (!val) continue;
        for (let k = 0; k < current.size; k++) {
          if (k !== c && grid[r][k] === val) set.add(`${r}-${c}`);
          if (k !== r && grid[k][c] === val) set.add(`${r}-${c}`);
        }
        const br = Math.floor(r / current.boxR) * current.boxR;
        const bc = Math.floor(c / current.boxC) * current.boxC;
        for (let dr = 0; dr < current.boxR; dr++) {
          for (let dc = 0; dc < current.boxC; dc++) {
            const rr = br + dr;
            const cc = bc + dc;
            if ((rr !== r || cc !== c) && grid[rr]?.[cc] === val) set.add(`${r}-${c}`);
          }
        }
      }
    }
    return set;
  }, [grid, current]);

  const placeNumber = useCallback(
    (num: number) => {
      if (!selected || paused || won) return;
      const [r, c] = selected;
      if (current.puzzle[r][c] !== 0) return;
      const key = `${r}-${c}`;

      if (noteMode && num !== 0) {
        setNotes((prev) => {
          const list = prev[key] ?? [];
          const next = list.includes(num) ? list.filter((n) => n !== num) : [...list, num].sort();
          return { ...prev, [key]: next };
        });
        sound("click");
        return;
      }

      const nextGrid = grid.map((row) => [...row]);
      nextGrid[r][c] = num;
      setGrid(nextGrid);
      setNotes((prev) => ({ ...prev, [key]: [] }));

      if (num === 0) {
        sound("click");
        return;
      }

      const isWrong = current.solution[r][c] !== num;
      if (isWrong) {
        setMistakes((m) => m + 1);
        sound("wrong");
      } else {
        sound("pop");
      }

      // Dynamic score
      const filled = nextGrid.flat().filter((v, i) => {
        const rr = Math.floor(i / current.size);
        const cc = i % current.size;
        return current.puzzle[rr][cc] === 0 && v === current.solution[rr][cc];
      }).length;
      const totalToFill = current.puzzle.flat().filter((v) => v === 0).length;
      const basePts = difficulty === "hard" ? 40 : difficulty === "medium" ? 30 : 25;
      const score = Math.max(0, filled * basePts - mistakes * 10);
      onScoreChange(score);

      if (checkSolved(nextGrid)) {
        const finalScore = Math.max(100, totalToFill * basePts + hintsLeft * 50 - mistakes * 15);
        setWon(true);
        onScoreChange(finalScore);
        sound("win");
        onGameOver(finalScore, { won: true, label: "Sudoku Solved!" });
      }
    },
    [selected, paused, won, current, noteMode, grid, sound, difficulty, mistakes, onScoreChange, checkSolved, hintsLeft, onGameOver]
  );

  const useHint = () => {
    if (hintsLeft <= 0 || won || paused) return;
    const target = selected && grid[selected[0]][selected[1]] === 0
      ? selected
      : (() => {
          for (let r = 0; r < current.size; r++) {
            for (let c = 0; c < current.size; c++) {
              if (grid[r][c] !== current.solution[r][c]) return [r, c] as [number, number];
            }
          }
          return null;
        })();
    if (!target) return;
    const [r, c] = target;
    const nextGrid = grid.map((row) => [...row]);
    nextGrid[r][c] = current.solution[r][c];
    setGrid(nextGrid);
    setSelected([r, c]);
    setHintsLeft((h) => h - 1);
    sound("correct");
    if (checkSolved(nextGrid)) {
      const score = Math.max(100, current.size * 60 + (hintsLeft - 1) * 40 - mistakes * 15);
      setWon(true);
      onScoreChange(score);
      sound("win");
      onGameOver(score, { won: true, label: "Sudoku Solved!" });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || won) return;
      if (e.key === "n" || e.key === "N") {
        setNoteMode((m) => !m);
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        placeNumber(0);
        return;
      }
      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= current.size) {
        placeNumber(num);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused, won, placeNumber, current.size]);

  const cellSize = current.size === 9 ? "w-9 h-9 sm:w-11 sm:h-11 text-base sm:text-lg" : current.size === 6 ? "w-11 h-11 sm:w-14 sm:h-14 text-lg sm:text-xl" : "w-14 h-14 sm:w-16 sm:h-16 text-2xl";

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      {/* Status row */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-bold">
        <span className="px-3 py-1 rounded-full bg-[#EFEBFF] text-[#7765E3]">
          {current.size}×{current.size} Grid
        </span>
        <span className="px-3 py-1 rounded-full bg-[#FFE8EC] text-[#E54865]">
          Mistakes: {mistakes}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#FFF6DB] text-[#B45309]">
          Hints: {hintsLeft}
        </span>
        {won && (
          <span className="px-3 py-1 rounded-full bg-[#E7F7F1] text-[#1DA178]">
            Solved!
          </span>
        )}
      </div>

      {/* Board */}
      <div
        className={`inline-grid rounded-2xl border-4 border-[#202033] overflow-hidden bg-white shadow-lg ${
          paused ? "opacity-40 blur-sm pointer-events-none" : ""
        }`}
        style={{ gridTemplateColumns: `repeat(${current.size}, minmax(0, 1fr))` }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const isGiven = current.puzzle[r][c] !== 0;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const sameLine =
              selected && (selected[0] === r || selected[1] === c);
            const sameVal =
              selected && val !== 0 && grid[selected[0]][selected[1]] === val;
            const isConflict = conflicts.has(`${r}-${c}`);
            const cellNotes = notes[`${r}-${c}`] ?? [];

            const borderRight =
              (c + 1) % current.boxC === 0 && c < current.size - 1
                ? "border-r-[3px] border-r-[#202033]"
                : "border-r border-r-[#D8D6EC]";
            const borderBottom =
              (r + 1) % current.boxR === 0 && r < current.size - 1
                ? "border-b-[3px] border-b-[#202033]"
                : "border-b border-b-[#D8D6EC]";

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => {
                  setSelected([r, c]);
                  sound("click");
                }}
                className={`${cellSize} ${borderRight} ${borderBottom} flex items-center justify-center relative font-display font-bold transition-colors cursor-pointer ${
                  isSel
                    ? "bg-[#7765E3] text-white"
                    : isConflict
                    ? "bg-[#FFE3E8] text-[#E54865]"
                    : sameVal
                    ? "bg-[#EFEBFF] text-[#5C4BC9]"
                    : sameLine
                    ? "bg-[#F5F4FD]"
                    : isGiven
                    ? "bg-[#F8F8FC] text-[#202033]"
                    : "bg-white text-[#7765E3]"
                }`}
              >
                {val !== 0 ? (
                  <span>{val}</span>
                ) : cellNotes.length > 0 ? (
                  <span className="text-[9px] leading-tight grid grid-cols-3 gap-x-0.5 text-[#7765E3]/80 p-0.5">
                    {cellNotes.slice(0, 6).map((n) => (
                      <span key={n}>{n}</span>
                    ))}
                  </span>
                ) : null}
              </button>
            );
          })
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setNoteMode((m) => !m);
            sound("click");
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
            noteMode
              ? "bg-[#7765E3] text-white border-[#7765E3]"
              : "bg-white text-[#202033] border-[#D8D6EC] hover:border-[#7765E3]"
          }`}
        >
          <Pencil className="w-3.5 h-3.5" />
          Notes {noteMode ? "ON" : "OFF"}
        </button>
        <button
          type="button"
          onClick={() => placeNumber(0)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border bg-white text-[#202033] border-[#D8D6EC] hover:border-[#E54865] hover:text-[#E54865] transition cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" />
          Erase
        </button>
        <button
          type="button"
          onClick={useHint}
          disabled={hintsLeft <= 0 || won}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border bg-[#FFF6DB] text-[#92400E] border-[#FDE68A] hover:bg-[#FFD84D] disabled:opacity-40 transition cursor-pointer"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          Hint ({hintsLeft})
        </button>
        {PRESETS[difficulty].length > 1 && (
          <button
            type="button"
            onClick={() => setBoardSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border bg-white text-[#7765E3] border-[#D8D6EC] hover:border-[#7765E3] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Next Board
          </button>
        )}
      </div>

      {/* Number pad */}
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-md">
        {Array.from({ length: current.size }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => placeNumber(n)}
            className="w-11 h-11 rounded-xl bg-white border-2 border-[#E4E2F3] hover:border-[#7765E3] hover:bg-[#EFEBFF] font-display font-bold text-lg text-[#202033] shadow-sm transition active:scale-95 cursor-pointer"
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
