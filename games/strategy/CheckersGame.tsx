"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Crown } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

type Piece = null | { team: "p" | "ai"; king: boolean };

interface Move {
  fr: number;
  fc: number;
  tr: number;
  tc: number;
  capR?: number;
  capC?: number;
}

function createBoard(): Piece[][] {
  const b: Piece[][] = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) b[r][c] = { team: "ai", king: false };
    }
  }
  for (let r = 5; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) b[r][c] = { team: "p", king: false };
    }
  }
  return b;
}

function getAllMoves(board: Piece[][], team: "p" | "ai"): Move[] {
  const jumps: Move[] = [];
  const simples: Move[] = [];
  const opp = team === "p" ? "ai" : "p";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.team !== team) continue;
      const drs = piece.king ? [-1, 1] : team === "p" ? [-1] : [1];
      for (const dr of drs) {
        for (const dc of [-1, 1]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          if (!board[nr][nc]) {
            simples.push({ fr: r, fc: c, tr: nr, tc: nc });
          } else if (board[nr][nc]?.team === opp) {
            const jr = nr + dr;
            const jc = nc + dc;
            if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && !board[jr][jc]) {
              jumps.push({ fr: r, fc: c, tr: jr, tc: jc, capR: nr, capC: nc });
            }
          }
        }
      }
    }
  }
  return jumps.length > 0 ? jumps : simples;
}

function applyMove(board: Piece[][], m: Move): Piece[][] {
  const next = board.map((r) => r.map((c) => (c ? { ...c } : null)));
  const piece = next[m.fr][m.fc]!;
  next[m.fr][m.fc] = null;
  if (m.capR !== undefined && m.capC !== undefined) {
    next[m.capR][m.capC] = null;
  }
  if (piece.team === "p" && m.tr === 0) piece.king = true;
  if (piece.team === "ai" && m.tr === 7) piece.king = true;
  next[m.tr][m.tc] = piece;
  return next;
}

export function CheckersGame({
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [board, setBoard] = useState<Piece[][]>(() => createBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [turn, setTurn] = useState<"p" | "ai">("p");
  const [captured, setCaptured] = useState(0);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    setBoard(createBoard());
    setSelected(null);
    setTurn("p");
    setCaptured(0);
    setEnded(false);
    onScoreChange(0);
  }, [restartSignal, onScoreChange]);

  const legalMoves = useMemo(() => (turn === "p" ? getAllMoves(board, "p") : []), [board, turn]);
  const pCount = board.flat().filter((p) => p?.team === "p").length;
  const aiCount = board.flat().filter((p) => p?.team === "ai").length;

  useEffect(() => {
    if (turn !== "ai" || ended) return;
    const id = setTimeout(() => {
      const moves = getAllMoves(board, "ai");
      if (moves.length === 0) {
        setEnded(true);
        const final = captured * 100 + 250;
        onScoreChange(final);
        sound("win");
        onGameOver(final, { won: true, label: "You Defeated the AI!" });
        return;
      }
      const pick = moves[Math.floor(Math.random() * moves.length)];
      const next = applyMove(board, pick);
      setBoard(next);
      sound(pick.capR !== undefined ? "explode" : "click");
      if (getAllMoves(next, "p").length === 0) {
        setEnded(true);
        sound("lose");
        onGameOver(captured * 100, { won: false, label: "No moves left!" });
      } else {
        setTurn("p");
      }
    }, 450);
    return () => clearTimeout(id);
  }, [turn, board, ended, captured, onScoreChange, sound, onGameOver]);

  const clickSquare = (r: number, c: number) => {
    if (turn !== "p" || ended) return;

    const mv = selected
      ? legalMoves.find((m) => m.fr === selected[0] && m.fc === selected[1] && m.tr === r && m.tc === c)
      : undefined;

    if (mv) {
      const next = applyMove(board, mv);
      setBoard(next);
      setSelected(null);
      if (mv.capR !== undefined) {
        const nextCap = captured + 1;
        setCaptured(nextCap);
        onScoreChange(nextCap * 100);
        sound("match");
      } else {
        sound("pop");
      }
      if (next.flat().filter((p) => p?.team === "ai").length === 0) {
        setEnded(true);
        const final = (captured + (mv.capR !== undefined ? 1 : 0)) * 100 + 300;
        onScoreChange(final);
        sound("win");
        onGameOver(final, { won: true, label: "All AI Pieces Captured!" });
      } else {
        setTurn("ai");
      }
      return;
    }

    if (board[r][c]?.team === "p") {
      setSelected([r, c]);
      sound("click");
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-extrabold">
        <span className="px-3 py-1 rounded-full bg-[#FFE8EC] text-[#E54865]">
          You (Coral): {pCount}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#202033] text-white">
          AI (Dark): {aiCount}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#FFF6DB] text-[#92400E]">
          {ended ? "Finished" : turn === "p" ? "Your Turn" : "AI Moving..."}
        </span>
      </div>

      <div className="inline-grid grid-cols-8 rounded-2xl overflow-hidden border-4 border-[#202033] shadow-xl">
        {board.map((row, r) =>
          row.map((piece, c) => {
            const dark = (r + c) % 2 === 1;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isTarget =
              selected &&
              legalMoves.some((m) => m.fr === selected[0] && m.fc === selected[1] && m.tr === r && m.tc === c);

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => clickSquare(r, c)}
                className={`w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center relative cursor-pointer ${
                  isTarget
                    ? "bg-[#FFD84D]"
                    : isSel
                    ? "bg-[#45DDE0]"
                    : dark
                    ? "bg-[#289672]"
                    : "bg-[#F3F8F6]"
                }`}
              >
                {piece && (
                  <span
                    className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shadow-md border-2 transition-transform ${
                      piece.team === "p"
                        ? "bg-[#FF5E7E] border-[#202033]"
                        : "bg-[#202033] border-white/30"
                    } ${isSel ? "scale-110" : ""}`}
                  >
                    {piece.king && <Crown className="w-4 h-4 text-[#FFD84D] fill-[#FFD84D]" />}
                  </span>
                )}
                {isTarget && !piece && (
                  <span className="w-3 h-3 rounded-full bg-[#202033]/35" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
