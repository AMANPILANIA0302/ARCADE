"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

interface RoundData {
  target: number;
  startCards: number[];
}

const ROUNDS: Record<"easy" | "medium" | "hard", RoundData[]> = {
  easy: [
    { target: 12, startCards: [3, 4, 2, 1] },
    { target: 15, startCards: [5, 2, 1, 6] },
    { target: 18, startCards: [6, 2, 3, 4] },
  ],
  medium: [
    { target: 24, startCards: [6, 3, 2, 4] },
    { target: 20, startCards: [8, 2, 5, 3] },
    { target: 28, startCards: [7, 2, 4, 3] },
  ],
  hard: [
    { target: 36, startCards: [9, 3, 2, 4] },
    { target: 42, startCards: [6, 5, 2, 7] },
    { target: 48, startCards: [8, 3, 4, 2] },
  ],
};

type Op = "+" | "-" | "×" | "÷";

export function QuickCalculateGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const rounds = ROUNDS[difficulty];
  const [roundIdx, setRoundIdx] = useState(0);
  const [cards, setCards] = useState<number[]>(rounds[0].startCards);
  const [firstIdx, setFirstIdx] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(false);

  const currentRound = rounds[roundIdx];

  useEffect(() => {
    setRoundIdx(0);
    setScore(0);
    setCards([...rounds[0].startCards]);
    setFirstIdx(null);
    setOp(null);
    setSolved(false);
    onScoreChange(0);
  }, [rounds, restartSignal, onScoreChange]);

  const resetRound = () => {
    setCards([...currentRound.startCards]);
    setFirstIdx(null);
    setOp(null);
    setSolved(false);
    sound("click");
  };

  const applyCard = (idx: number) => {
    if (paused || solved) return;
    if (firstIdx === null || op === null) {
      setFirstIdx(idx);
      sound("click");
      return;
    }
    if (idx === firstIdx) {
      setFirstIdx(null);
      return;
    }

    const a = cards[firstIdx];
    const b = cards[idx];
    let res: number | null = null;
    if (op === "+") res = a + b;
    if (op === "-") res = a - b;
    if (op === "×") res = a * b;
    if (op === "÷") {
      if (b !== 0 && a % b === 0) res = a / b;
    }

    if (res === null) {
      sound("wrong");
      return;
    }

    const nextCards = cards.filter((_, i) => i !== firstIdx && i !== idx);
    nextCards.push(res);
    setCards(nextCards);
    setFirstIdx(null);
    setOp(null);
    sound("pop");

    if (res === currentRound.target || (nextCards.length === 1 && nextCards[0] === currentRound.target)) {
      const bonus = difficulty === "hard" ? 200 : difficulty === "medium" ? 150 : 120;
      const nextScore = score + bonus;
      setScore(nextScore);
      setSolved(true);
      onScoreChange(nextScore);
      sound("win");

      if (roundIdx + 1 >= rounds.length) {
        setTimeout(() => onGameOver(nextScore, { won: true, label: "All Targets Crafted!" }), 650);
      }
    }
  };

  const nextRound = () => {
    const ni = roundIdx + 1;
    setRoundIdx(ni);
    setCards([...rounds[ni].startCards]);
    setFirstIdx(null);
    setOp(null);
    setSolved(false);
    sound("click");
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <span className="px-4 py-1.5 rounded-full bg-[#FCF0FF] text-[#C84AD8] text-xs font-extrabold">
          Round {roundIdx + 1} / {rounds.length}
        </span>
        <span className="px-5 py-2 rounded-2xl bg-[#202033] text-[#FFD84D] font-display text-2xl font-bold shadow-md">
          Goal: {currentRound.target}
        </span>
      </div>

      {/* Number Cards */}
      <div className={`flex flex-wrap items-center justify-center gap-3.5 min-h-[112px] ${paused ? "opacity-40 blur-sm" : ""}`}>
        {cards.map((val, idx) => {
          const active = firstIdx === idx;
          return (
            <button
              key={`${idx}-${val}`}
              type="button"
              onClick={() => applyCard(idx)}
              className={`w-20 h-24 rounded-2xl border-3 font-display text-3xl font-bold shadow-md transition-all cursor-pointer ${
                val === currentRound.target
                  ? "bg-[#E7F7F1] border-[#21A179] text-[#146C51] scale-105"
                  : active
                  ? "bg-[#C84AD8] border-[#202033] text-white -translate-y-2"
                  : "bg-white border-[#202033] text-[#202033] hover:-translate-y-1"
              }`}
            >
              {val}
            </button>
          );
        })}
      </div>

      {/* Operators */}
      {!solved ? (
        <div className="space-y-4 text-center">
          <div className="flex items-center justify-center gap-2.5">
            {(["+", "-", "×", "÷"] as Op[]).map((symbol) => (
              <button
                key={symbol}
                type="button"
                disabled={firstIdx === null}
                onClick={() => {
                  setOp(symbol);
                  sound("click");
                }}
                className={`w-14 h-14 rounded-2xl border-2 font-display text-2xl font-bold transition cursor-pointer disabled:opacity-35 ${
                  op === symbol
                    ? "bg-[#FFD84D] border-[#202033] text-[#202033] scale-105"
                    : "bg-white border-[#E4E2F3] text-[#202033] hover:border-[#C84AD8]"
                }`}
              >
                {symbol}
              </button>
            ))}
          </div>
          <p className="text-xs font-bold text-[#8585A1]">
            1. Pick a card → 2. Pick an operator → 3. Merge into the next card!
          </p>
          <button
            type="button"
            onClick={resetRound}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E4E2F3] bg-white text-xs font-bold text-[#7765E3] hover:border-[#7765E3] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Cards
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 animate-pop-in">
          <p className="inline-flex items-center gap-2 font-display text-xl font-bold text-[#1DA178]">
            <Sparkles className="w-5 h-5" /> Exact Target Hit!
          </p>
          {roundIdx + 1 < rounds.length && (
            <button
              type="button"
              onClick={nextRound}
              className="px-6 py-2.5 rounded-2xl bg-[#C84AD8] hover:bg-[#AF39BF] text-white font-display font-bold text-sm shadow-md cursor-pointer"
            >
              Next Target →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
