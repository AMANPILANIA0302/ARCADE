"use client";

import React, { useEffect, useState } from "react";
import { GameComponentProps } from "@/lib/types";

const EMOJIS = ["🚀", "🎮", "👾", "⭐", "💎", "🎯", "🔥", "⚡", "🌈", "🎲", "🏆", "🧩"];

interface CardItem {
  id: number;
  icon: string;
  flipped: boolean;
  matched: boolean;
}

function buildDeck(difficulty: "easy" | "medium" | "hard"): CardItem[] {
  const pairs = difficulty === "easy" ? 6 : difficulty === "medium" ? 8 : 10;
  const picks = EMOJIS.slice(0, pairs);
  const deck = [...picks, ...picks]
    .sort(() => Math.random() - 0.5)
    .map((icon, idx) => ({ id: idx, icon, flipped: false, matched: false }));
  return deck;
}

export function MemoryMatchGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [cards, setCards] = useState<CardItem[]>(() => buildDeck(difficulty));
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    setCards(buildDeck(difficulty));
    setOpenIds([]);
    setMoves(0);
    setCombo(0);
    setScore(0);
    setLocked(false);
    onScoreChange(0);
  }, [difficulty, restartSignal, onScoreChange]);

  const flip = (id: number) => {
    if (paused || locked) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched) return;

    sound("flip");
    const nextCards = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    const nextOpen = [...openIds, id];
    setCards(nextCards);
    setOpenIds(nextOpen);

    if (nextOpen.length === 2) {
      setLocked(true);
      setMoves((m) => m + 1);
      const [idA, idB] = nextOpen;
      const a = nextCards.find((c) => c.id === idA)!;
      const b = nextCards.find((c) => c.id === idB)!;

      if (a.icon === b.icon) {
        const nextCombo = combo + 1;
        const nextScore = score + 50 * nextCombo;
        setCombo(nextCombo);
        setScore(nextScore);
        onScoreChange(nextScore);
        setTimeout(() => {
          sound("match");
          const matchedDeck = nextCards.map((c) =>
            c.id === idA || c.id === idB ? { ...c, matched: true } : c
          );
          setCards(matchedDeck);
          setOpenIds([]);
          setLocked(false);
          if (matchedDeck.every((c) => c.matched)) {
            const finalScore = nextScore + Math.max(0, 200 - moves * 6);
            setScore(finalScore);
            onScoreChange(finalScore);
            sound("win");
            onGameOver(finalScore, { won: true, label: `Cleared in ${moves + 1} moves!` });
          }
        }, 320);
      } else {
        setCombo(0);
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.id === idA || c.id === idB ? { ...c, flipped: false } : c))
          );
          setOpenIds([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  const cols = difficulty === "hard" ? "grid-cols-5" : "grid-cols-4";

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-lg mx-auto">
      <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-bold">
        <span className="px-3 py-1 rounded-full bg-[#E4FAFA] text-[#0F9DA1]">Moves: {moves}</span>
        <span className="px-3 py-1 rounded-full bg-[#FFF6DB] text-[#B45309]">
          Combo: ×{Math.max(1, combo)}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#EFEBFF] text-[#7765E3]">
          Pairs: {cards.filter((c) => c.matched).length / 2} / {cards.length / 2}
        </span>
      </div>

      <div className={`grid ${cols} gap-2.5 sm:gap-3 w-full ${paused ? "opacity-40 blur-sm pointer-events-none" : ""}`}>
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => flip(card.id)}
            aria-label={card.flipped || card.matched ? card.icon : "Hidden card"}
            className={`aspect-square rounded-2xl border-3 flex items-center justify-center text-3xl sm:text-4xl font-bold transition-all duration-200 cursor-pointer shadow-sm ${
              card.matched
                ? "bg-[#E7F7F1] border-[#21A179] scale-[0.96]"
                : card.flipped
                ? "bg-white border-[#16B5B9] scale-[1.03]"
                : "bg-gradient-to-br from-[#7765E3] to-[#45DDE0] border-[#202033] text-white hover:scale-[1.04]"
            }`}
          >
            {card.flipped || card.matched ? (
              card.icon
            ) : (
              <span className="font-display text-xl opacity-75">?</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
