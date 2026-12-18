"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Eraser, CheckCircle2 } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

interface Cage {
  id: number;
  label: string;
  op: "+" | "-" | "×" | "÷" | "=";
  target: number;
  cells: [number, number][];
  bg: string;
}

interface KenKenBoard {
  size: number;
  solution: number[][];
  cages: Cage[];
}

const BOARDS: Record<"easy" | "medium" | "hard", KenKenBoard> = {
  easy: {
    size: 4,
    solution: [
      [1, 3, 2, 4],
      [2, 4, 1, 3],
      [3, 1, 4, 2],
      [4, 2, 3, 1],
    ],
    cages: [
      { id: 0, label: "4+", op: "+", target: 4, cells: [[0, 0], [0, 1]], bg: "#EFEBFF" },
      { id: 1, label: "2÷", op: "÷", target: 2, cells: [[0, 2], [0, 3]], bg: "#E4FAFA" },
      { id: 2, label: "2−", op: "-", target: 2, cells: [[1, 0], [1, 1]], bg: "#FDEAF9" },
      { id: 3, label: "1", op: "=", target: 1, cells: [[1, 2]], bg: "#FFF6DB" },
      { id: 4, label: "6×", op: "×", target: 6, cells: [[1, 3], [2, 3]], bg: "#E7F7F1" },
      { id: 5, label: "3×", op: "×", target: 3, cells: [[2, 0], [2, 1]], bg: "#FFF6DB" },
      { id: 6, label: "7+", op: "+", target: 7, cells: [[2, 2], [3, 2]], bg: "#EFEBFF" },
      { id: 7, label: "2−", op: "-", target: 2, cells: [[3, 0], [3, 1]], bg: "#E4FAFA" },
      { id: 8, label: "1", op: "=", target: 1, cells: [[3, 3]], bg: "#FDEAF9" },
    ],
  },
  medium: {
    size: 4,
    solution: [
      [2, 1, 4, 3],
      [4, 3, 2, 1],
      [1, 4, 3, 2],
      [3, 2, 1, 4],
    ],
    cages: [
      { id: 0, label: "8×", op: "×", target: 8, cells: [[0, 0], [1, 0]], bg: "#EFEBFF" },
      { id: 1, label: "3−", op: "-", target: 3, cells: [[0, 1], [0, 2]], bg: "#E4FAFA" },
      { id: 2, label: "3÷", op: "÷", target: 3, cells: [[0, 3], [1, 3]], bg: "#FFF6DB" },
      { id: 3, label: "5+", op: "+", target: 5, cells: [[1, 1], [1, 2]], bg: "#FDEAF9" },
      { id: 4, label: "4×", op: "×", target: 4, cells: [[2, 0], [2, 1]], bg: "#E7F7F1" },
      { id: 5, label: "3÷", op: "÷", target: 3, cells: [[2, 2], [3, 2]], bg: "#EFEBFF" },
      { id: 6, label: "8×", op: "×", target: 8, cells: [[2, 3], [3, 3]], bg: "#E4FAFA" },
      { id: 7, label: "1−", op: "-", target: 1, cells: [[3, 0], [3, 1]], bg: "#FFF6DB" },
    ],
  },
  hard: {
    size: 5,
    solution: [
      [1, 2, 3, 4, 5],
      [2, 3, 4, 5, 1],
      [3, 4, 5, 1, 2],
      [4, 5, 1, 2, 3],
      [5, 1, 2, 3, 4],
    ],
    cages: [
      { id: 0, label: "3+", op: "+", target: 3, cells: [[0, 0], [0, 1]], bg: "#EFEBFF" },
      { id: 1, label: "7+", op: "+", target: 7, cells: [[0, 2], [0, 3]], bg: "#E4FAFA" },
      { id: 2, label: "5×", op: "×", target: 5, cells: [[0, 4], [1, 4]], bg: "#FFF6DB" },
      { id: 3, label: "6×", op: "×", target: 6, cells: [[1, 0], [1, 1]], bg: "#FDEAF9" },
      { id: 4, label: "9+", op: "+", target: 9, cells: [[1, 2], [1, 3]], bg: "#E7F7F1" },
      { id: 5, label: "7+", op: "+", target: 7, cells: [[2, 0], [2, 1]], bg: "#E4FAFA" },
      { id: 6, label: "5×", op: "×", target: 5, cells: [[2, 2], [2, 3]], bg: "#EFEBFF" },
      { id: 7, label: "6×", op: "×", target: 6, cells: [[2, 4], [3, 4]], bg: "#FDEAF9" },
      { id: 8, label: "9+", op: "+", target: 9, cells: [[3, 0], [3, 1]], bg: "#FFF6DB" },
      { id: 9, label: "2÷", op: "÷", target: 2, cells: [[3, 2], [3, 3]], bg: "#E7F7F1" },
      { id: 10, label: "5×", op: "×", target: 5, cells: [[4, 0], [4, 1]], bg: "#EFEBFF" },
      { id: 11, label: "5+", op: "+", target: 5, cells: [[4, 2], [4, 3]], bg: "#FFF6DB" },
      { id: 12, label: "4", op: "=", target: 4, cells: [[4, 4]], bg: "#E4FAFA" },
    ],
  },
};

function checkCage(cage: Cage, grid: number[][]): boolean {
  const vals = cage.cells.map(([r, c]) => grid[r]?.[c] ?? 0);
  if (vals.some((v) => v === 0)) return false;
  if (cage.op === "=") return vals[0] === cage.target;
  if (cage.op === "+") return vals.reduce((a, b) => a + b, 0) === cage.target;
  if (cage.op === "×") return vals.reduce((a, b) => a * b, 1) === cage.target;
  if (cage.op === "-" && vals.length === 2) return Math.abs(vals[0] - vals[1]) === cage.target;
  if (cage.op === "÷" && vals.length === 2) {
    const hi = Math.max(vals[0], vals[1]);
    const lo = Math.min(vals[0], vals[1]);
    return lo > 0 && hi / lo === cage.target;
  }
  return false;
}

export function KenKenGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const board = BOARDS[difficulty];
  const [grid, setGrid] = useState<number[][]>(() =>
    Array.from({ length: board.size }, () => Array(board.size).fill(0))
  );
  const [selected, setSelected] = useState<[number, number]>([0, 0]);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setGrid(Array.from({ length: board.size }, () => Array(board.size).fill(0)));
    setSelected([0, 0]);
    setWon(false);
    onScoreChange(0);
  }, [board, restartSignal, onScoreChange]);

  const cellToCage = useMemo(() => {
    const map: Record<string, { cage: Cage; isLabelCell: boolean }> = {};
    for (const cage of board.cages) {
      cage.cells.forEach(([r, c], i) => {
        map[`${r}-${c}`] = { cage, isLabelCell: i === 0 };
      });
    }
    return map;
  }, [board]);

  const place = (num: number) => {
    if (paused || won) return;
    const [r, c] = selected;
    const next = grid.map((row) => [...row]);
    next[r][c] = num;
    setGrid(next);
    sound(num === 0 ? "click" : "pop");

    const solvedCages = board.cages.filter((cg) => checkCage(cg, next)).length;
    onScoreChange(solvedCages * 40);

    // Full win check
    const allFilled = next.every((row) => row.every((v) => v > 0));
    if (allFilled) {
      const latinOk = next.every(
        (row, ri) =>
          new Set(row).size === board.size &&
          new Set(next.map((rr) => rr[ri])).size === board.size
      );
      const cagesOk = board.cages.every((cg) => checkCage(cg, next));
      if (latinOk && cagesOk) {
        const finalScore = board.size * board.size * 25 + 150;
        setWon(true);
        onScoreChange(finalScore);
        sound("win");
        onGameOver(finalScore, { won: true, label: "KenKen Mastered!" });
      } else {
        sound("wrong");
      }
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || won) return;
      if (e.key === "Backspace" || e.key === "Delete") {
        place(0);
        return;
      }
      const n = parseInt(e.key, 10);
      if (!isNaN(n) && n >= 1 && n <= board.size) {
        place(n);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const cellCls =
    board.size === 5 ? "w-14 h-14 sm:w-16 sm:h-16 text-xl" : "w-16 h-16 sm:w-20 sm:h-20 text-2xl";

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex items-center gap-2 text-xs font-bold">
        <span className="px-3 py-1 rounded-full bg-[#EFEBFF] text-[#7765E3]">
          Digits 1–{board.size} · No Row/Col Repeats
        </span>
        {won && (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E7F7F1] text-[#1DA178]">
            <CheckCircle2 className="w-3.5 h-3.5" /> Solved!
          </span>
        )}
      </div>

      <div
        className={`inline-grid rounded-2xl border-4 border-[#202033] overflow-hidden shadow-lg ${
          paused ? "opacity-40 blur-sm pointer-events-none" : ""
        }`}
        style={{ gridTemplateColumns: `repeat(${board.size}, minmax(0, 1fr))` }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const info = cellToCage[`${r}-${c}`];
            const isSel = selected[0] === r && selected[1] === c;
            const cageOk = checkCage(info.cage, grid);
            const rightDiff =
              c < board.size - 1 && cellToCage[`${r}-${c + 1}`].cage.id !== info.cage.id;
            const bottomDiff =
              r < board.size - 1 && cellToCage[`${r + 1}-${c}`].cage.id !== info.cage.id;

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => {
                  setSelected([r, c]);
                  sound("click");
                }}
                style={{ backgroundColor: isSel ? "#7765E3" : cageOk ? "#D8F5EA" : info.cage.bg }}
                className={`${cellCls} relative flex items-center justify-center font-display font-bold transition-colors cursor-pointer ${
                  isSel ? "text-white" : "text-[#202033]"
                } ${rightDiff ? "border-r-[3px] border-r-[#202033]" : "border-r border-r-[#202033]/20"} ${
                  bottomDiff ? "border-b-[3px] border-b-[#202033]" : "border-b border-b-[#202033]/20"
                }`}
              >
                {info.isLabelCell && (
                  <span
                    className={`absolute top-1 left-1.5 text-[10px] font-extrabold leading-none ${
                      isSel ? "text-[#FFD84D]" : "text-[#202033]"
                    }`}
                  >
                    {info.cage.label}
                  </span>
                )}
                <span className="mt-1.5">{val > 0 ? val : ""}</span>
              </button>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: board.size }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => place(n)}
            className="w-12 h-12 rounded-xl bg-white border-2 border-[#E4E2F3] hover:border-[#7765E3] hover:bg-[#EFEBFF] font-display font-bold text-xl text-[#202033] shadow-sm transition active:scale-95 cursor-pointer"
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => place(0)}
          className="h-12 px-4 rounded-xl bg-white border-2 border-[#E4E2F3] hover:border-[#E54865] text-xs font-extrabold text-[#E54865] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Eraser className="w-4 h-4" />
          Clear
        </button>
      </div>
    </div>
  );
}
