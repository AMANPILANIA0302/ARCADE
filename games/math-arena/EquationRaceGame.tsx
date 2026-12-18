"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Flag, Zap } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

function makeEq(difficulty: "easy" | "medium" | "hard") {
  const ops = difficulty === "easy" ? ["+", "-"] : ["+", "-", "×"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const a = op === "×" ? 2 + Math.floor(Math.random() * 11) : 4 + Math.floor(Math.random() * (difficulty === "hard" ? 45 : 22));
  const b = op === "×" ? 2 + Math.floor(Math.random() * 9) : 2 + Math.floor(Math.random() * Math.min(a - 1, 20));
  const ans = op === "+" ? a + b : op === "-" ? a - b : a * b;
  const set = new Set([ans]);
  while (set.size < 4) {
    const c = Math.max(0, ans + (Math.floor(Math.random() * 9) + 1) * (Math.random() > 0.5 ? 1 : -1));
    if (c !== ans) set.add(c);
  }
  return { text: `${a} ${op} ${b}`, ans, choices: Array.from(set).sort(() => Math.random() - 0.5) };
}

export function EquationRaceGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [playerPos, setPlayerPos] = useState(0);
  const [botPos, setBotPos] = useState(0);
  const [score, setScore] = useState(0);
  const [turbo, setTurbo] = useState(false);
  const [ended, setEnded] = useState(false);
  const [eq, setEq] = useState(() => makeEq(difficulty));

  useEffect(() => {
    setPlayerPos(0);
    setBotPos(0);
    setScore(0);
    setTurbo(false);
    setEnded(false);
    setEq(makeEq(difficulty));
    onScoreChange(0);
  }, [difficulty, restartSignal, onScoreChange]);

  // Bot advances smoothly
  useEffect(() => {
    if (paused || ended) return;
    const speed = difficulty === "hard" ? 2.4 : difficulty === "medium" ? 1.75 : 1.2;
    const id = setInterval(() => {
      setBotPos((prev) => {
        const next = Math.min(100, prev + speed);
        if (next >= 100 && !ended) {
          setEnded(true);
          sound("lose");
          onGameOver(score, { won: false, label: "Bot Finished First!" });
        }
        return next;
      });
    }, 350);
    return () => clearInterval(id);
  }, [paused, ended, difficulty, score, sound, onGameOver]);

  const pick = useCallback(
    (val: number) => {
      if (paused || ended) return;
      if (val === eq.ans) {
        const boost = difficulty === "easy" ? 13 : 11;
        const nextPos = Math.min(100, playerPos + boost);
        const nextScore = score + 25 + Math.round((100 - botPos) * 0.2);
        setPlayerPos(nextPos);
        setScore(nextScore);
        setTurbo(true);
        setTimeout(() => setTurbo(false), 300);
        onScoreChange(nextScore);
        sound("correct");
        if (nextPos >= 100) {
          const finalScore = nextScore + 150;
          setScore(finalScore);
          setEnded(true);
          onScoreChange(finalScore);
          sound("win");
          onGameOver(finalScore, { won: true, label: "You Won the Race!" });
          return;
        }
      } else {
        setPlayerPos((p) => Math.max(0, p - 4));
        sound("wrong");
      }
      setEq(makeEq(difficulty));
    },
    [paused, ended, eq, difficulty, playerPos, score, botPos, onScoreChange, sound, onGameOver]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < 4) pick(eq.choices[idx]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [eq, pick]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto">
      {/* Race Track */}
      <div className="w-full rounded-3xl bg-[#202033] p-5 space-y-4 border-3 border-[#3B3B55] shadow-lg relative overflow-hidden">
        <div className="absolute right-6 top-0 bottom-0 w-3 opacity-80 flex flex-col">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className={`flex-1 ${i % 2 === 0 ? "bg-white" : "bg-[#202033]"}`} />
          ))}
        </div>

        {/* Player lane */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#FFD84D] pr-8">
            <span className="flex items-center gap-1">YOU {turbo && <Zap className="w-3.5 h-3.5 fill-current" />}</span>
            <span>{Math.round(playerPos)}%</span>
          </div>
          <div className="h-11 rounded-2xl bg-[#343452] relative overflow-hidden pr-12">
            <div
              className="absolute top-1.5 bottom-1.5 w-12 rounded-xl bg-[#FF5E7E] border-2 border-white flex items-center justify-center text-lg transition-all duration-200 shadow-md"
              style={{ left: `calc(${Math.min(playerPos, 92)}% - 0px)` }}
            >
              🏎️
            </div>
          </div>
        </div>

        {/* Bot lane */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#45DDE0] pr-8">
            <span className="flex items-center gap-1">TURBO BOT</span>
            <span>{Math.round(botPos)}%</span>
          </div>
          <div className="h-11 rounded-2xl bg-[#343452] relative overflow-hidden pr-12">
            <div
              className="absolute top-1.5 bottom-1.5 w-12 rounded-xl bg-[#7765E3] border-2 border-[#45DDE0] flex items-center justify-center text-lg transition-all duration-300"
              style={{ left: `calc(${Math.min(botPos, 92)}% - 0px)` }}
            >
              🤖
            </div>
          </div>
        </div>

        <p className="text-[11px] font-bold text-white/60 flex items-center gap-1">
          <Flag className="w-3 h-3" /> Reach 100% before Turbo Bot crosses the checkered line!
        </p>
      </div>

      {/* Equation box */}
      <div className="w-full rounded-3xl bg-white border-3 border-[#202033] p-6 text-center shadow-md">
        <p className="font-display text-4xl sm:text-5xl font-bold text-[#202033]">
          {eq.text} = ?
        </p>
      </div>

      {/* Buttons */}
      <div className="w-full grid grid-cols-2 gap-3">
        {eq.choices.map((val, i) => (
          <button
            key={`${eq.text}-${val}-${i}`}
            type="button"
            disabled={paused || ended}
            onClick={() => pick(val)}
            className="relative py-4 rounded-2xl bg-white border-2 border-[#E4E2F3] hover:border-[#FF5E7E] hover:bg-[#FFF0F4] font-display text-3xl font-bold text-[#202033] transition active:scale-95 cursor-pointer"
          >
            <span className="absolute top-2 left-3 text-[11px] font-bold text-[#9E98CC]">{i + 1}</span>
            {val}
          </button>
        ))}
      </div>
    </div>
  );
}
