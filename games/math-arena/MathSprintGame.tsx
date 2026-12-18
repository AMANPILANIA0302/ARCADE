"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Flame, Timer, Zap } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

interface Question {
  prompt: string;
  answer: number;
  choices: number[];
}

function makeQuestion(difficulty: "easy" | "medium" | "hard"): Question {
  const ops = difficulty === "easy" ? ["+", "-"] : difficulty === "medium" ? ["+", "-", "×"] : ["+", "-", "×", "÷"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = 0;
  let b = 0;
  let ans = 0;

  if (op === "+") {
    const cap = difficulty === "easy" ? 20 : difficulty === "medium" ? 50 : 99;
    a = 2 + Math.floor(Math.random() * cap);
    b = 2 + Math.floor(Math.random() * cap);
    ans = a + b;
  } else if (op === "-") {
    const cap = difficulty === "easy" ? 20 : difficulty === "medium" ? 50 : 99;
    a = 6 + Math.floor(Math.random() * cap);
    b = 1 + Math.floor(Math.random() * (a - 1));
    ans = a - b;
  } else if (op === "×") {
    const cap = difficulty === "medium" ? 12 : 16;
    a = 2 + Math.floor(Math.random() * cap);
    b = 2 + Math.floor(Math.random() * (difficulty === "medium" ? 10 : 12));
    ans = a * b;
  } else {
    b = 2 + Math.floor(Math.random() * 11);
    ans = 2 + Math.floor(Math.random() * 12);
    a = b * ans;
  }

  const set = new Set<number>([ans]);
  while (set.size < 4) {
    const delta = (Math.floor(Math.random() * 7) + 1) * (Math.random() > 0.5 ? 1 : -1);
    const cand = Math.max(0, ans + delta);
    if (cand !== ans) set.add(cand);
  }
  const choices = Array.from(set).sort(() => Math.random() - 0.5);
  return { prompt: `${a} ${op} ${b}`, answer: ans, choices };
}

export function MathSprintGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [solved, setSolved] = useState(0);
  const [q, setQ] = useState<Question>(() => makeQuestion(difficulty));
  const [flash, setFlash] = useState<"none" | "ok" | "bad">("none");
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    setTimeLeft(60);
    setScore(0);
    setStreak(0);
    setSolved(0);
    setQ(makeQuestion(difficulty));
    setFlash("none");
    setEnded(false);
    onScoreChange(0);
  }, [difficulty, restartSignal, onScoreChange]);

  useEffect(() => {
    if (paused || ended) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setEnded(true);
          sound("win");
          onGameOver(score, { won: score >= 150, label: `${solved} Equations Solved!` });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [paused, ended, score, solved, onGameOver, sound]);

  const answer = useCallback(
    (val: number) => {
      if (paused || ended) return;
      if (val === q.answer) {
        const nextStreak = streak + 1;
        const mult = Math.min(5, 1 + Math.floor(nextStreak / 3));
        const pts = (difficulty === "hard" ? 20 : difficulty === "medium" ? 15 : 10) * mult;
        const nextScore = score + pts;
        setStreak(nextStreak);
        setSolved((s) => s + 1);
        setScore(nextScore);
        onScoreChange(nextScore);
        setFlash("ok");
        sound("correct");
      } else {
        setStreak(0);
        setFlash("bad");
        sound("wrong");
      }
      setTimeout(() => setFlash("none"), 180);
      setQ(makeQuestion(difficulty));
    },
    [paused, ended, q, streak, difficulty, score, onScoreChange, sound]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || ended) return;
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < 4) answer(q.choices[idx]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused, ended, q, answer]);

  const mult = Math.min(5, 1 + Math.floor(streak / 3));

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg mx-auto">
      {/* HUD */}
      <div className="w-full grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#FFF0FC] border border-[#E65BD5]/30 p-3 text-center">
          <p className="text-[11px] font-extrabold uppercase text-[#E65BD5] flex items-center justify-center gap-1">
            <Timer className="w-3.5 h-3.5" /> Time
          </p>
          <p className={`font-display text-2xl font-bold ${timeLeft <= 10 ? "text-[#E54865]" : "text-[#202033]"}`}>
            {timeLeft}s
          </p>
        </div>
        <div className="rounded-2xl bg-[#FFF6DB] border border-[#F59E0B]/30 p-3 text-center">
          <p className="text-[11px] font-extrabold uppercase text-[#B45309] flex items-center justify-center gap-1">
            <Flame className="w-3.5 h-3.5" /> Streak
          </p>
          <p className="font-display text-2xl font-bold text-[#202033]">{streak}</p>
        </div>
        <div className="rounded-2xl bg-[#EFEBFF] border border-[#7765E3]/30 p-3 text-center">
          <p className="text-[11px] font-extrabold uppercase text-[#7765E3] flex items-center justify-center gap-1">
            <Zap className="w-3.5 h-3.5" /> Combo
          </p>
          <p className="font-display text-2xl font-bold text-[#7765E3]">×{mult}</p>
        </div>
      </div>

      {/* Timer bar */}
      <div className="w-full h-3 rounded-full bg-[#F2F1FA] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-linear"
          style={{
            width: `${(timeLeft / 60) * 100}%`,
            backgroundColor: timeLeft <= 10 ? "#E54865" : "#E65BD5",
          }}
        />
      </div>

      {/* Question Card */}
      <div
        className={`w-full rounded-3xl border-3 p-8 text-center shadow-lg transition-all ${
          paused ? "opacity-40 blur-sm" : ""
        } ${
          flash === "ok"
            ? "bg-[#E7F7F1] border-[#21A179] scale-[1.02]"
            : flash === "bad"
            ? "bg-[#FFE8EC] border-[#E54865] scale-[0.98]"
            : "bg-white border-[#202033]"
        }`}
      >
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#E65BD5] mb-2">
          Solve Fast!
        </p>
        <p className="font-display text-5xl sm:text-6xl font-bold text-[#202033] tracking-tight">
          {q.prompt} = ?
        </p>
      </div>

      {/* Choice Grid */}
      <div className="w-full grid grid-cols-2 gap-3">
        {q.choices.map((val, idx) => (
          <button
            key={`${q.prompt}-${val}-${idx}`}
            type="button"
            disabled={paused || ended}
            onClick={() => answer(val)}
            className="relative py-5 rounded-2xl border-2 border-[#E4E2F3] bg-white hover:border-[#E65BD5] hover:bg-[#FFF0FC] font-display text-3xl font-bold text-[#202033] shadow-sm transition active:scale-95 cursor-pointer"
          >
            <span className="absolute top-2 left-3 text-[11px] font-extrabold text-[#9E98CC]">
              {idx + 1}
            </span>
            {val}
          </button>
        ))}
      </div>
    </div>
  );
}
