"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { GameComponentProps, SoundType } from "@/lib/types";

const PADS = [
  { id: 0, label: "Cyan", bg: "#45DDE0", active: "#9BF6F8", tone: "tone0" as SoundType },
  { id: 1, label: "Pink", bg: "#E65BD5", active: "#FBA8F0", tone: "tone1" as SoundType },
  { id: 2, label: "Yellow", bg: "#FFD84D", active: "#FFF1A8", tone: "tone2" as SoundType },
  { id: 3, label: "Purple", bg: "#7765E3", active: "#B4A8FB", tone: "tone3" as SoundType },
];

export function SimonSaysGame({
  difficulty,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerStep, setPlayerStep] = useState(0);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [phase, setPhase] = useState<"idle" | "showing" | "input" | "ended">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const speedMs = difficulty === "hard" ? 360 : difficulty === "medium" ? 480 : 600;

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSequence([]);
    setPlayerStep(0);
    setLitPad(null);
    setPhase("idle");
    onScoreChange(0);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [difficulty, restartSignal, onScoreChange]);

  const playSequence = useCallback(
    (seq: number[]) => {
      setPhase("showing");
      setPlayerStep(0);
      let idx = 0;

      const step = () => {
        if (idx >= seq.length) {
          setLitPad(null);
          setPhase("input");
          return;
        }
        const pad = seq[idx];
        setLitPad(pad);
        sound(PADS[pad].tone);
        timerRef.current = setTimeout(() => {
          setLitPad(null);
          idx++;
          timerRef.current = setTimeout(step, 160);
        }, speedMs);
      };

      timerRef.current = setTimeout(step, 350);
    },
    [sound, speedMs]
  );

  const startGame = () => {
    const first = [Math.floor(Math.random() * 4)];
    setSequence(first);
    playSequence(first);
  };

  const pressPad = useCallback(
    (id: number) => {
      if (phase !== "input") return;
      setLitPad(id);
      sound(PADS[id].tone);
      setTimeout(() => setLitPad((cur) => (cur === id ? null : cur)), 200);

      if (id !== sequence[playerStep]) {
        setPhase("ended");
        sound("lose");
        onGameOver(Math.max(0, sequence.length - 1), {
          won: sequence.length >= 6,
          label: `Reached Round ${sequence.length}`,
        });
        return;
      }

      if (playerStep + 1 === sequence.length) {
        onScoreChange(sequence.length);
        const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
        setSequence(nextSeq);
        playSequence(nextSeq);
      } else {
        setPlayerStep((s) => s + 1);
      }
    },
    [phase, sequence, playerStep, sound, onGameOver, onScoreChange, playSequence]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < 4) pressPad(idx);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pressPad]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
      <div className="px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#202033] text-[#45DDE0]">
        {phase === "idle"
          ? "Press Start to Listen"
          : phase === "showing"
          ? `Watch Round ${sequence.length}...`
          : phase === "input"
          ? `Your Turn (${playerStep}/${sequence.length})`
          : "Game Over"}
      </div>

      {/* Classic 4-pad circular arcade deck */}
      <div className="relative p-4 rounded-full bg-[#202033] shadow-2xl border-4 border-[#3B3B55]">
        <div className="grid grid-cols-2 gap-3 w-64 h-64 sm:w-76 sm:h-76">
          {PADS.map((pad) => {
            const isLit = litPad === pad.id;
            return (
              <button
                key={pad.id}
                type="button"
                disabled={phase !== "input"}
                onClick={() => pressPad(pad.id)}
                aria-label={`${pad.label} pad`}
                style={{ backgroundColor: isLit ? pad.active : pad.bg }}
                className={`rounded-3xl border-3 border-[#202033] transition-all cursor-pointer flex items-center justify-center ${
                  isLit ? "scale-105 shadow-[0_0_28px_rgba(255,255,255,0.65)]" : "opacity-90 hover:opacity-100"
                } ${phase !== "input" ? "cursor-default" : "active:scale-95"}`}
              >
                <span className="text-xs font-black text-[#202033]/50">{pad.id + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Center hub */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-20 h-20 rounded-full bg-white border-4 border-[#202033] shadow-lg flex flex-col items-center justify-center pointer-events-auto">
            {phase === "idle" ? (
              <button
                type="button"
                onClick={startGame}
                className="w-full h-full rounded-full flex flex-col items-center justify-center text-[#7765E3] font-display font-bold text-xs hover:bg-[#EFEBFF] cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                GO
              </button>
            ) : (
              <>
                <span className="text-[9px] font-extrabold text-[#8585A1]">ROUND</span>
                <span className="font-display text-2xl font-bold text-[#202033] leading-none">
                  {Math.max(1, sequence.length)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs font-bold text-[#8585A1] text-center">
        Use clicks, taps, or number keys 1–4 to repeat the melody.
      </p>
    </div>
  );
}
