"use client";

import React, { useEffect, useMemo, useState } from "react";
import { GameComponentProps } from "@/lib/types";

type Cell = 0 | 1 | 2; // 1 = Black (player), 2 = White (AI)
const DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

function initialBoard(): Cell[][] {
  const b: Cell[][] = Array.from({ length: 8 }, () => Array(8).fill(0));
  b[3][3] = 2;
  b[3][4] = 1;
  b[4][3] = 1;
  b[4][4] = 2;
  return b;
}

function getFlips(board: Cell[][], r: number, c: number, player: 1 | 2): [number, number][] {
  if (board[r][c] !== 0) return [];
  const opp: Cell = player === 1 ? 2 : 1;
  const all: [number, number][] = [];
  for (const [dr, dc] of DIRS) {
    const line: [number, number][] = [];
    let rr = r + dr;
    let cc = c + dc;
    while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && board[rr][cc] === opp) {
      line.push([rr, cc]);
      rr += dr;
      cc += dc;
    }
    if (line.length > 0 && rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && board[rr][cc] === player) {
      all.push(...line);
    }
  }
  return all;
}

function getValidMoves(board: Cell[][], player: 1 | 2) {
  const moves: { r: number; c: number; flips: [number, number][] }[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const flips = getFlips(board, r, c, player);
      if (flips.length > 0) moves.push({ r, c, flips });
    }
  }
  return moves;
}

function countDiscs(board: Cell[][]) {
  let b = 0;
  let w = 0;
  for (const row of board) {
    for (const v of row) {
      if (v === 1) b++;
      if (v === 2) w++;
    }
  }
  return { b, w };
}

function cornerWeight(r: number, c: number): number {
  if ((r === 0 || r === 7) && (c === 0 || c === 7)) return 100;
  if (r === 0 || r === 7 || c === 0 || c === 7) return 15;
  return 0;
}

export function ReversiGame({
  difficulty,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [board, setBoard] = useState<Cell[][]>(() => initialBoard());
  const [turn, setTurn] = useState<1 | 2>(1);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    setBoard(initialBoard());
    setTurn(1);
    setEnded(false);
    onScoreChange(2);
  }, [restartSignal, difficulty, onScoreChange]);

  const counts = useMemo(() => countDiscs(board), [board]);
  const playerMoves = useMemo(() => getValidMoves(board, 1), [board]);

  const applyMove = (curr: Cell[][], r: number, c: number, flips: [number, number][], p: 1 | 2) => {
    const next = curr.map((row) => [...row]);
    next[r][c] = p;
    for (const [fr, fc] of flips) next[fr][fc] = p;
    return next;
  };

  const conclude = (b: Cell[][]) => {
    const { b: black, w: white } = countDiscs(b);
    setEnded(true);
    onScoreChange(black);
    sound(black >= white ? "win" : "lose");
    onGameOver(black, {
      won: black > white,
      label: black > white ? `You won ${black}–${white}!` : `Match ended ${black}–${white}`,
    });
  };

  // AI turn
  useEffect(() => {
    if (turn !== 2 || ended) return;
    const id = setTimeout(() => {
      const moves = getValidMoves(board, 2);
      if (moves.length === 0) {
        if (getValidMoves(board, 1).length === 0) conclude(board);
        else setTurn(1);
        return;
      }

      const pick =
        difficulty === "easy"
          ? moves[Math.floor(Math.random() * moves.length)]
          : [...moves].sort(
              (a, b) =>
                b.flips.length +
                cornerWeight(b.r, b.c) -
                (a.flips.length + cornerWeight(a.r, a.c))
            )[0];

      const next = applyMove(board, pick.r, pick.c, pick.flips, 2);
      setBoard(next);
      sound("click");
      const nextCounts = countDiscs(next);
      onScoreChange(nextCounts.b);

      if (getValidMoves(next, 1).length > 0) {
        setTurn(1);
      } else if (getValidMoves(next, 2).length === 0) {
        conclude(next);
      } else {
        setTurn(2);
      }
    }, 420);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, board, ended, difficulty]);

  const handleCell = (r: number, c: number) => {
    if (turn !== 1 || ended) return;
    const m = playerMoves.find((mv) => mv.r === r && mv.c === c);
    if (!m) return;
    const next = applyMove(board, r, c, m.flips, 1);
    setBoard(next);
    sound("pop");
    const nextCounts = countDiscs(next);
    onScoreChange(nextCounts.b);

    if (getValidMoves(next, 2).length > 0) {
      setTurn(2);
    } else if (getValidMoves(next, 1).length === 0) {
      conclude(next);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-extrabold">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#202033] text-white">
          <span className="w-3 h-3 rounded-full bg-white inline-block" /> You: {counts.b}
        </span>
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E9F6F1] text-[#146C51] border border-[#1D8A6B]/30">
          AI: {counts.w}
        </span>
        <span className="px-3 py-1.5 rounded-full bg-[#FFF6DB] text-[#92400E]">
          {ended ? "Finished" : turn === 1 ? "Your turn" : "AI thinking..."}
        </span>
      </div>

      <div className="inline-grid grid-cols-8 gap-0.5 p-2 rounded-2xl bg-[#156E55] border-4 border-[#202033] shadow-xl">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const valid = turn === 1 && playerMoves.some((m) => m.r === r && m.c === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCell(r, c)}
                className="w-9 h-9 sm:w-11 sm:h-11 bg-[#1D8A6B] hover:bg-[#239C79] flex items-center justify-center relative cursor-pointer transition-colors"
              >
                {cell !== 0 && (
                  <span
                    className={`w-7 h-7 sm:w-8.5 sm:h-8.5 rounded-full shadow-md transition-transform ${
                      cell === 1
                        ? "bg-[#202033] border-2 border-white/25"
                        : "bg-white border-2 border-[#202033]/20"
                    }`}
                  />
                )}
                {valid && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFD84D]/90" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
