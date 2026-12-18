"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

interface CrossPuzzle {
  title: string;
  // 2x2 hidden cells: a, b, c, d
  // Row 1: a opR1 b = resR1
  // Row 2: c opR2 d = resR2
  // Col 1: a opC1 c = resC1
  // Col 2: b opC2 d = resC2
  solution: [number, number, number, number];
  ops: { r1: "+" | "-"; r2: "+" | "-"; c1: "+" | "-"; c2: "+" | "-" };
  bank: number[];
}

function evalOp(a: number, op: "+" | "-", b: number) {
  return op === "+" ? a + b : a - b;
}

function buildCrossPuzzle(difficulty: "easy" | "medium" | "hard", round: number): CrossPuzzle {
  const max = difficulty === "easy" ? 9 : difficulty === "medium" ? 15 : 24;
  const seed = (round * 17 + (difficulty === "easy" ? 3 : difficulty === "medium" ? 11 : 19)) % 97;
  const a = 3 + ((seed * 3) % Math.max(4, max - 4));
  const b = 2 + ((seed * 5) % Math.max(3, Math.floor(max / 2)));
  const c = 2 + ((seed * 7) % Math.max(3, Math.floor(max / 2)));
  const d = 1 + ((seed * 11) % Math.max(3, Math.floor(max / 2)));
  const ops: CrossPuzzle["ops"] =
    difficulty === "easy"
      ? { r1: "+", r2: "+", c1: "+", c2: "+" }
      : {
          r1: round % 2 === 0 ? "+" : "-",
          r2: "+",
          c1: "+",
          c2: round % 3 === 0 ? "-" : "+",
        };

  // Avoid negative row/col results by swapping
  const sa = ops.r1 === "-" && a < b ? b + 3 : a;
  const sb = b;
  const sc = c;
  const sd = ops.c2 === "-" && b < d ? Math.max(1, b - 1) : d;

  const extra1 = 1 + ((seed * 13) % max);
  const extra2 = 2 + ((seed * 19) % max);
  const bank = [sa, sb, sc, sd, extra1, extra2].sort((x, y) => x - y);
  return {
    title: `Grid #${round + 1}`,
    solution: [sa, sb, sc, sd],
    ops,
    bank,
  };
}

export function CrossMathGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [round, setRound] = useState(0);
  const puzzle = useMemo(
    () => buildCrossPuzzle(difficulty, round + restartSignal * 7),
    [difficulty, round, restartSignal]
  );

  const [slots, setSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [usedIdx, setUsedIdx] = useState<(number | null)[]>([null, null, null, null]);
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [score, setScore] = useState(0);
  const [solvedRound, setSolvedRound] = useState(false);

  useEffect(() => {
    setRound(0);
    setScore(0);
    onScoreChange(0);
  }, [restartSignal, difficulty, onScoreChange]);

  useEffect(() => {
    setSlots([null, null, null, null]);
    setUsedIdx([null, null, null, null]);
    setSelectedSlot(0);
    setSolvedRound(false);
  }, [puzzle]);

  const targets = {
    r1: evalOp(puzzle.solution[0], puzzle.ops.r1, puzzle.solution[1]),
    r2: evalOp(puzzle.solution[2], puzzle.ops.r2, puzzle.solution[3]),
    c1: evalOp(puzzle.solution[0], puzzle.ops.c1, puzzle.solution[2]),
    c2: evalOp(puzzle.solution[1], puzzle.ops.c2, puzzle.solution[3]),
  };

  const r1Ok = slots[0] !== null && slots[1] !== null && evalOp(slots[0], puzzle.ops.r1, slots[1]) === targets.r1;
  const r2Ok = slots[2] !== null && slots[3] !== null && evalOp(slots[2], puzzle.ops.r2, slots[3]) === targets.r2;
  const c1Ok = slots[0] !== null && slots[2] !== null && evalOp(slots[0], puzzle.ops.c1, slots[2]) === targets.c1;
  const c2Ok = slots[1] !== null && slots[3] !== null && evalOp(slots[1], puzzle.ops.c2, slots[3]) === targets.c2;

  const pickBankTile = (bIdx: number) => {
    if (paused || solvedRound) return;
    if (usedIdx.includes(bIdx)) return;

    const targetSlot = selectedSlot;
    const nextSlots = [...slots];
    const nextUsed = [...usedIdx];
    nextSlots[targetSlot] = puzzle.bank[bIdx];
    nextUsed[targetSlot] = bIdx;
    setSlots(nextSlots);
    setUsedIdx(nextUsed);
    sound("pop");

    const nextEmpty = nextSlots.findIndex((v) => v === null);
    if (nextEmpty !== -1) setSelectedSlot(nextEmpty);

    if (nextSlots.every((v) => v !== null)) {
      const [a, b, c, d] = nextSlots as number[];
      const ok =
        evalOp(a, puzzle.ops.r1, b) === targets.r1 &&
        evalOp(c, puzzle.ops.r2, d) === targets.r2 &&
        evalOp(a, puzzle.ops.c1, c) === targets.c1 &&
        evalOp(b, puzzle.ops.c2, d) === targets.c2;
      if (ok) {
        const gain = difficulty === "hard" ? 200 : difficulty === "medium" ? 150 : 100;
        const nextScore = score + gain;
        setScore(nextScore);
        setSolvedRound(true);
        onScoreChange(nextScore);
        sound("win");
        if (round >= 2) {
          setTimeout(() => onGameOver(nextScore, { won: true, label: "3 Cross Grids Cleared!" }), 650);
        }
      } else {
        sound("wrong");
      }
    }
  };

  const clearSlot = (slotIdx: number) => {
    if (solvedRound || paused) return;
    const nextSlots = [...slots];
    const nextUsed = [...usedIdx];
    nextSlots[slotIdx] = null;
    nextUsed[slotIdx] = null;
    setSlots(nextSlots);
    setUsedIdx(nextUsed);
    setSelectedSlot(slotIdx);
    sound("click");
  };

  const renderSlot = (idx: number) => {
    const val = slots[idx];
    const sel = selectedSlot === idx && !solvedRound;
    return (
      <button
        type="button"
        onClick={() => (val !== null ? clearSlot(idx) : setSelectedSlot(idx))}
        className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-3 font-display font-bold text-2xl sm:text-3xl transition-all cursor-pointer shadow-sm ${
          solvedRound
            ? "bg-[#E7F7F1] border-[#21A179] text-[#146C51]"
            : sel
            ? "bg-[#EFEBFF] border-[#7765E3] text-[#7765E3] scale-105"
            : val !== null
            ? "bg-white border-[#202033] text-[#202033]"
            : "bg-[#F6F5FC] border-dashed border-[#B7B2E4] text-[#9E98CC]"
        }`}
      >
        {val ?? "?"}
      </button>
    );
  };

  const renderTarget = (val: number, ok: boolean) => (
    <div
      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center font-display font-bold text-xl sm:text-2xl border-2 transition-colors ${
        ok
          ? "bg-[#21A179] border-[#146C51] text-white"
          : "bg-[#202033] border-[#202033] text-[#FFD84D]"
      }`}
    >
      {val}
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <div className="flex items-center gap-2.5 text-xs font-bold">
        <span className="px-3 py-1 rounded-full bg-[#EFEBFF] text-[#7765E3]">
          Round {round + 1} / 3
        </span>
        <span className="px-3 py-1 rounded-full bg-[#FFF6DB] text-[#B45309]">
          Tap slot, then pick a tile
        </span>
      </div>

      {/* Crossword equation grid */}
      <div className={`grid grid-cols-5 gap-2 sm:gap-3 items-center justify-items-center ${paused ? "opacity-40 blur-sm" : ""}`}>
        {renderSlot(0)}
        <span className="font-display font-bold text-2xl sm:text-3xl text-[#7765E3]">{puzzle.ops.r1}</span>
        {renderSlot(1)}
        <span className="font-display font-bold text-2xl sm:text-3xl text-[#9E98CC]">=</span>
        {renderTarget(targets.r1, r1Ok)}

        <span className="font-display font-bold text-2xl sm:text-3xl text-[#E65BD5]">{puzzle.ops.c1}</span>
        <span />
        <span className="font-display font-bold text-2xl sm:text-3xl text-[#E65BD5]">{puzzle.ops.c2}</span>
        <span />
        <span />

        {renderSlot(2)}
        <span className="font-display font-bold text-2xl sm:text-3xl text-[#7765E3]">{puzzle.ops.r2}</span>
        {renderSlot(3)}
        <span className="font-display font-bold text-2xl sm:text-3xl text-[#9E98CC]">=</span>
        {renderTarget(targets.r2, r2Ok)}

        <span className="font-display font-bold text-2xl text-[#9E98CC]">=</span>
        <span />
        <span className="font-display font-bold text-2xl text-[#9E98CC]">=</span>
        <span />
        <span />

        {renderTarget(targets.c1, c1Ok)}
        <span />
        {renderTarget(targets.c2, c2Ok)}
        <span />
        <span />
      </div>

      {/* Number bank */}
      {solvedRound ? (
        <div className="flex flex-col items-center gap-3 animate-pop-in">
          <p className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#1DA178]">
            <CheckCircle2 className="w-5 h-5" />
            Perfect Cross Equation!
          </p>
          {round < 2 && (
            <button
              type="button"
              onClick={() => setRound((r) => r + 1)}
              className="px-6 py-2.5 rounded-2xl bg-[#7765E3] hover:bg-[#6351D1] text-white font-display font-bold text-sm shadow-md cursor-pointer"
            >
              Next Grid →
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3 w-full max-w-md text-center">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#8585A1]">
            Number Tile Bank
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {puzzle.bank.map((num, idx) => {
              const used = usedIdx.includes(idx);
              return (
                <button
                  key={`${num}-${idx}`}
                  type="button"
                  disabled={used}
                  onClick={() => pickBankTile(idx)}
                  className={`w-14 h-14 rounded-2xl font-display font-bold text-2xl border-2 transition cursor-pointer ${
                    used
                      ? "opacity-25 bg-[#F2F1FA] border-dashed border-[#C7C4E0] cursor-not-allowed"
                      : "bg-[#FFD84D] hover:bg-[#F5C82E] border-[#202033] text-[#202033] shadow-sm active:scale-95"
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setSlots([null, null, null, null]);
              setUsedIdx([null, null, null, null]);
              setSelectedSlot(0);
              sound("click");
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7765E3] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear board
          </button>
        </div>
      )}
    </div>
  );
}
