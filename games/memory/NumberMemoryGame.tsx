"use client";

import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

function genDigits(len: number) {
  let out = String(1 + Math.floor(Math.random() * 9));
  for (let i = 1; i < len; i++) {
    out += String(Math.floor(Math.random() * 10));
  }
  return out;
}

export function NumberMemoryGame({
  difficulty,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const startLen = difficulty === "hard" ? 5 : difficulty === "medium" ? 4 : 3;
  const [digits, setDigits] = useState(startLen);
  const [target, setTarget] = useState("");
  const [input, setInput] = useState("");
  const [progress, setProgress] = useState(100);
  const [phase, setPhase] = useState<"idle" | "show" | "input" | "result" | "ended">("idle");
  const [lastOk, setLastOk] = useState(false);

  useEffect(() => {
    setDigits(startLen);
    setTarget("");
    setInput("");
    setPhase("idle");
    onScoreChange(0);
  }, [startLen, restartSignal, onScoreChange]);

  const beginRound = (len: number) => {
    const num = genDigits(len);
    setTarget(num);
    setInput("");
    setProgress(100);
    setPhase("show");
    sound("pop");
  };

  useEffect(() => {
    if (phase !== "show") return;
    const duration = Math.max(1100, 1200 + digits * (difficulty === "hard" ? 260 : 420));
    const start = Date.now();
    const id = setInterval(() => {
      const pct = Math.max(0, 100 - ((Date.now() - start) / duration) * 100);
      setProgress(pct);
      if (pct <= 0) {
        clearInterval(id);
        setPhase("input");
      }
    }, 40);
    return () => clearInterval(id);
  }, [phase, digits, difficulty]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (phase !== "input" || !input.trim()) return;
    const ok = input.trim() === target;
    setLastOk(ok);
    if (ok) {
      onScoreChange(digits);
      sound("correct");
      setPhase("result");
    } else {
      sound("lose");
      setPhase("ended");
      onGameOver(Math.max(0, digits - 1), {
        won: digits >= 7,
        label: `Best Span: ${Math.max(0, digits - 1)} digits`,
      });
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
      <span className="px-4 py-1 rounded-full bg-[#E8FAFA] text-[#0FA4AF] text-xs font-extrabold">
        Current Length: {digits} Digits
      </span>

      {phase === "idle" && (
        <div className="w-full rounded-3xl bg-[#E8FAFA] border-2 border-[#0FA4AF]/30 p-10 text-center space-y-4">
          <p className="font-display text-2xl font-bold text-[#202033]">
            How many digits can you remember?
          </p>
          <p className="text-sm text-[#5C5C77]">
            A number flashes briefly. Type it back cleanly to add another digit!
          </p>
          <button
            type="button"
            onClick={() => beginRound(startLen)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0FA4AF] hover:bg-[#0B8A94] text-white font-display font-bold shadow-md cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> Start Test
          </button>
        </div>
      )}

      {phase === "show" && (
        <div className="w-full rounded-3xl bg-[#202033] border-4 border-[#0FA4AF] p-10 text-center space-y-5 shadow-xl">
          <p className="font-display text-4xl sm:text-5xl font-bold text-[#45DDE0] tracking-[0.18em] break-all">
            {target}
          </p>
          <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#FFD84D] transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {phase === "input" && (
        <form onSubmit={submit} className="w-full space-y-4 text-center">
          <p className="font-display text-xl font-bold text-[#202033]">What was the number?</p>
          <input
            type="text"
            inputMode="numeric"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder="Type digits..."
            className="w-full text-center font-display text-3xl font-bold tracking-[0.2em] py-4 px-4 rounded-2xl border-3 border-[#0FA4AF] bg-white text-[#202033] outline-none"
          />
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#0FA4AF] hover:bg-[#0B8A94] text-white font-display font-bold text-base shadow-md cursor-pointer"
          >
            Submit Answer
          </button>
        </form>
      )}

      {phase === "result" && lastOk && (
        <div className="w-full rounded-3xl bg-[#E7F7F1] border-2 border-[#21A179] p-8 text-center space-y-4 animate-pop-in">
          <p className="text-xs font-extrabold uppercase text-[#146C51]">Correct!</p>
          <p className="font-display text-3xl font-bold text-[#202033] tracking-[0.16em]">
            {target}
          </p>
          <button
            type="button"
            onClick={() => {
              const nextLen = digits + 1;
              setDigits(nextLen);
              beginRound(nextLen);
            }}
            className="px-6 py-3 rounded-2xl bg-[#21A179] hover:bg-[#198261] text-white font-display font-bold text-sm cursor-pointer"
          >
            Next Level ({digits + 1} digits) →
          </button>
        </div>
      )}

      {phase === "ended" && (
        <div className="w-full rounded-3xl bg-[#FFE8EC] border-2 border-[#E54865] p-8 text-center space-y-3">
          <p className="font-display text-xl font-bold text-[#E54865]">Oops! Almost had it.</p>
          <p className="text-xs font-bold text-[#5C5C77]">
            Expected: <span className="font-mono text-[#202033]">{target}</span> · You typed:{" "}
            <span className="font-mono text-[#E54865]">{input}</span>
          </p>
        </div>
      )}
    </div>
  );
}
