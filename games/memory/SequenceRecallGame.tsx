"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Heart, Play } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

export function SequenceRecallGame({
  difficulty,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [gridSize, setGridSize] = useState(difficulty === "hard" ? 4 : 3);
  const [pattern, setPattern] = useState<number[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [phase, setPhase] = useState<"idle" | "memorize" | "recall" | "ended">("idle");

  const startRound = useCallback(
    (lvl: number) => {
      const size = lvl >= 6 || difficulty === "hard" ? 5 : lvl >= 3 || difficulty === "medium" ? 4 : 3;
      const total = size * size;
      const count = Math.min(total - 2, 2 + lvl + (difficulty === "hard" ? 1 : 0));
      const set = new Set<number>();
      while (set.size < count) set.add(Math.floor(Math.random() * total));
      setGridSize(size);
      setPattern(Array.from(set));
      setPicked([]);
      setWrongPicks([]);
      setPhase("memorize");
      sound("pop");

      const delay = Math.max(950, 1750 - lvl * 70);
      setTimeout(() => {
        setPhase("recall");
      }, delay);
    },
    [difficulty, sound]
  );

  useEffect(() => {
    setLevel(1);
    setLives(3);
    setScore(0);
    setPattern([]);
    setPicked([]);
    setWrongPicks([]);
    setPhase("idle");
    onScoreChange(0);
  }, [difficulty, restartSignal, onScoreChange]);

  const tapCell = (idx: number) => {
    if (phase !== "recall") return;
    if (picked.includes(idx) || wrongPicks.includes(idx)) return;

    if (pattern.includes(idx)) {
      const nextPicked = [...picked, idx];
      setPicked(nextPicked);
      sound("correct");
      if (nextPicked.length === pattern.length) {
        const nextScore = score + level * 40;
        setScore(nextScore);
        onScoreChange(nextScore);
        setTimeout(() => {
          const nextLvl = level + 1;
          setLevel(nextLvl);
          startRound(nextLvl);
        }, 550);
      }
    } else {
      setWrongPicks((prev) => [...prev, idx]);
      sound("wrong");
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        setPhase("ended");
        sound("lose");
        onGameOver(score, { won: level >= 5, label: `Reached Level ${level}` });
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-md mx-auto">
      <div className="flex items-center justify-between w-full px-1">
        <span className="px-3.5 py-1 rounded-full bg-[#EBF8FF] text-[#24B6D6] text-xs font-extrabold">
          Level {level} · {pattern.length || "?"} tiles
        </span>
        <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFE8EC]">
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < lives ? "fill-[#E54865] text-[#E54865]" : "text-[#E54865]/25"}`}
            />
          ))}
        </div>
      </div>

      {phase === "idle" ? (
        <div className="w-full rounded-3xl bg-[#EBF8FF] border-2 border-[#24B6D6]/30 p-10 text-center space-y-4">
          <p className="font-display text-2xl font-bold text-[#202033]">
            Memorize the glowing tiles!
          </p>
          <p className="text-sm text-[#5C5C77]">
            Tiles flash briefly, then go dark. Tap every tile that was lit to level up.
          </p>
          <button
            type="button"
            onClick={() => startRound(1)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#24B6D6] hover:bg-[#199BB8] text-white font-display font-bold shadow-md cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> Start Lab
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#24B6D6]">
            {phase === "memorize" ? "Memorize Pattern..." : phase === "recall" ? "Tap the lit tiles!" : "Experiment Complete"}
          </p>
          <div
            className="grid gap-2.5 p-4 rounded-3xl bg-[#202033] border-3 border-[#3B3B55] shadow-xl w-full max-w-[360px]"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: gridSize * gridSize }, (_, idx) => {
              const isLit = phase === "memorize" && pattern.includes(idx);
              const isRight = picked.includes(idx);
              const isWrong = wrongPicks.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => tapCell(idx)}
                  className={`aspect-square rounded-xl transition-all duration-150 cursor-pointer ${
                    isLit
                      ? "bg-[#45DDE0] shadow-[0_0_16px_rgba(69,221,224,0.75)] scale-105"
                      : isRight
                      ? "bg-[#21A179] scale-100"
                      : isWrong
                      ? "bg-[#E54865]"
                      : "bg-[#343452] hover:bg-[#414168]"
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
