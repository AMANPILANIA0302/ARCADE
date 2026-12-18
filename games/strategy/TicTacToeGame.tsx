"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

type Mark = "X" | "O" | null;

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(board: Mark[]): { winner: Mark; line: number[] | null } {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: null };
}

function minimax(board: Mark[], isMax: boolean): number {
  const { winner } = checkWinner(board);
  if (winner === "O") return 10;
  if (winner === "X") return -10;
  if (board.every(Boolean)) return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = isMax ? "O" : "X";
    const val = minimax(board, !isMax);
    board[i] = null;
    best = isMax ? Math.max(best, val) : Math.min(best, val);
  }
  return best;
}

function getAiMove(board: Mark[], difficulty: "easy" | "medium" | "hard"): number {
  const empty = board.map((v, i) => (v ? -1 : i)).filter((i) => i !== -1);
  if (empty.length === 0) return -1;
  if (difficulty === "easy") return empty[Math.floor(Math.random() * empty.length)];
  if (difficulty === "medium" && Math.random() < 0.45) {
    return empty[Math.floor(Math.random() * empty.length)];
  }
  let bestScore = -Infinity;
  let move = empty[0];
  for (const i of empty) {
    const copy = [...board];
    copy[i] = "O";
    const score = minimax(copy, false);
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

export function TicTacToeGame({
  difficulty,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [mode, setMode] = useState<"ai" | "2p">("ai");
  const [board, setBoard] = useState<Mark[]>(Array(9).fill(null));
  const [xTurn, setXTurn] = useState(true);
  const [tally, setTally] = useState({ x: 0, o: 0, draw: 0 });
  const [result, setResult] = useState<{ winner: Mark | "draw"; line: number[] | null } | null>(null);

  useEffect(() => {
    setBoard(Array(9).fill(null));
    setXTurn(true);
    setResult(null);
  }, [restartSignal, mode, difficulty]);

  const finish = (next: Mark[], lastScoreX: number) => {
    const { winner, line } = checkWinner(next);
    if (winner) {
      setResult({ winner, line });
      const nextTally =
        winner === "X"
          ? { ...tally, x: tally.x + 1 }
          : { ...tally, o: tally.o + 1 };
      setTally(nextTally);
      const pts = nextTally.x * 100;
      onScoreChange(pts);
      sound(winner === "X" ? "win" : "lose");
      if (mode === "ai") {
        onGameOver(pts, { won: winner === "X", label: winner === "X" ? "You Won!" : "AI Won!" });
      }
      return true;
    }
    if (next.every(Boolean)) {
      setResult({ winner: "draw", line: null });
      setTally((t) => ({ ...t, draw: t.draw + 1 }));
      sound("pop");
      return true;
    }
    void lastScoreX;
    return false;
  };

  const clickCell = (idx: number) => {
    if (board[idx] || result) return;
    if (mode === "ai" && !xTurn) return;

    const next = [...board];
    next[idx] = xTurn ? "X" : "O";
    setBoard(next);
    sound("pop");
    if (finish(next, tally.x * 100)) return;

    if (mode === "2p") {
      setXTurn(!xTurn);
      return;
    }

    setXTurn(false);
    setTimeout(() => {
      const aiIdx = getAiMove([...next], difficulty);
      if (aiIdx === -1) return;
      next[aiIdx] = "O";
      setBoard([...next]);
      sound("click");
      if (!finish([...next], tally.x * 100)) {
        setXTurn(true);
      }
    }, 280);
  };

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-md mx-auto">
      <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#F2F1FA]">
        {(["ai", "2p"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              mode === m ? "bg-white text-[#21A179] shadow-sm" : "text-[#5C5C77]"
            }`}
          >
            {m === "ai" ? `vs ${difficulty.toUpperCase()} AI` : "Local 2 Player"}
          </button>
        ))}
      </div>

      {/* Tally */}
      <div className="grid grid-cols-3 gap-2.5 w-full max-w-[330px] text-center">
        <div className="rounded-2xl bg-[#EFEBFF] p-2.5">
          <p className="text-[10px] font-extrabold text-[#7765E3]">X WINS</p>
          <p className="font-display text-xl font-bold text-[#202033]">{tally.x}</p>
        </div>
        <div className="rounded-2xl bg-[#F2F1FA] p-2.5">
          <p className="text-[10px] font-extrabold text-[#8585A1]">DRAWS</p>
          <p className="font-display text-xl font-bold text-[#202033]">{tally.draw}</p>
        </div>
        <div className="rounded-2xl bg-[#FDEAF9] p-2.5">
          <p className="text-[10px] font-extrabold text-[#E65BD5]">O WINS</p>
          <p className="font-display text-xl font-bold text-[#202033]">{tally.o}</p>
        </div>
      </div>

      {/* Board */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-3xl bg-[#E7F7F1] border-4 border-[#202033] shadow-xl">
        {board.map((mark, idx) => {
          const isWinCell = result?.line?.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => clickCell(idx)}
              className={`w-22 h-22 sm:w-24 sm:h-24 rounded-2xl border-2 flex items-center justify-center font-display text-5xl font-bold transition-all cursor-pointer shadow-sm ${
                isWinCell
                  ? "bg-[#FFD84D] border-[#202033] scale-105"
                  : "bg-white border-[#CBE8DD] hover:border-[#21A179]"
              } ${mark === "X" ? "text-[#7765E3]" : "text-[#E65BD5]"}`}
            >
              {mark}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-bold text-[#202033]">
          {result
            ? result.winner === "draw"
              ? "It's a Draw!"
              : `${result.winner} Wins!`
            : `Turn: ${xTurn ? "X" : "O"}`}
        </span>
        {result && (
          <button
            type="button"
            onClick={() => {
              setBoard(Array(9).fill(null));
              setXTurn(true);
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#21A179] text-white text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Next Round
          </button>
        )}
      </div>
    </div>
  );
}
