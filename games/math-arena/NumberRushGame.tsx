"use client";

import React, { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

interface Orb {
  id: number;
  value: number;
  x: number; // %
  y: number; // %
  speed: number;
  color: string;
}

const COLORS = ["#7765E3", "#E65BD5", "#16B5B9", "#FF8A3D", "#FFD84D"];

function makeTarget(difficulty: "easy" | "medium" | "hard") {
  if (difficulty === "easy") return 6 + Math.floor(Math.random() * 8);
  if (difficulty === "medium") return 10 + Math.floor(Math.random() * 11);
  return 14 + Math.floor(Math.random() * 15);
}

export function NumberRushGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const [target, setTarget] = useState(() => makeTarget(difficulty));
  const [orbs, setOrbs] = useState<Orb[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [ended, setEnded] = useState(false);
  const idRef = useRef(1);
  const scoreRef = useRef(0);
  const targetRef = useRef(target);

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useEffect(() => {
    const t = makeTarget(difficulty);
    setTarget(t);
    targetRef.current = t;
    setOrbs([]);
    setSelectedId(null);
    setLives(3);
    setScore(0);
    scoreRef.current = 0;
    setEnded(false);
    onScoreChange(0);
  }, [difficulty, restartSignal, onScoreChange]);

  // Spawn & fall loop
  useEffect(() => {
    if (paused || ended) return;

    const spawn = () => {
      setOrbs((prev) => {
        if (prev.length >= 9) return prev;
        const t = targetRef.current;
        // Guarantee helpful pairs often
        const existingNeed = prev.length > 0 && Math.random() < 0.55
          ? t - prev[Math.floor(Math.random() * prev.length)].value
          : null;
        const val =
          existingNeed && existingNeed >= 1 && existingNeed < t
            ? existingNeed
            : 1 + Math.floor(Math.random() * Math.max(2, t - 1));
        const orb: Orb = {
          id: idRef.current++,
          value: val,
          x: 10 + Math.random() * 76,
          y: -4,
          speed: (difficulty === "hard" ? 1.55 : difficulty === "medium" ? 1.15 : 0.85) + Math.random() * 0.4,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        };
        return [...prev, orb];
      });
    };

    spawn();
    spawn();
    const spawnId = setInterval(spawn, difficulty === "hard" ? 1400 : 1800);

    const tickId = setInterval(() => {
      setOrbs((prev) => {
        let escaped = 0;
        const kept: Orb[] = [];
        for (const o of prev) {
          const ny = o.y + o.speed;
          if (ny >= 104) escaped++;
          else kept.push({ ...o, y: ny });
        }
        if (escaped > 0) {
          sound("wrong");
          setLives((l) => {
            const next = l - escaped;
            if (next <= 0) {
              setEnded(true);
              sound("lose");
              onGameOver(scoreRef.current, { won: false, label: "Arena Overflowed!" });
              return 0;
            }
            return next;
          });
        }
        return kept;
      });
    }, 90);

    return () => {
      clearInterval(spawnId);
      clearInterval(tickId);
    };
  }, [paused, ended, difficulty, sound, onGameOver]);

  const tapOrb = (orb: Orb) => {
    if (paused || ended) return;
    if (selectedId === null) {
      setSelectedId(orb.id);
      sound("click");
      return;
    }
    if (selectedId === orb.id) {
      setSelectedId(null);
      return;
    }
    const first = orbs.find((o) => o.id === selectedId);
    if (!first) {
      setSelectedId(orb.id);
      return;
    }

    if (first.value + orb.value === target) {
      setOrbs((prev) => prev.filter((o) => o.id !== first.id && o.id !== orb.id));
      const nextScore = scoreRef.current + 30;
      scoreRef.current = nextScore;
      setScore(nextScore);
      onScoreChange(nextScore);
      sound("match");
      setTarget(makeTarget(difficulty));
      setSelectedId(null);
    } else {
      sound("wrong");
      setSelectedId(orb.id);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-xl mx-auto">
      <div className="w-full flex items-center justify-between gap-3">
        <div className="px-5 py-2 rounded-2xl bg-[#202033] text-[#FFD84D] font-display text-xl font-bold shadow-md">
          SUM = {target}
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFE8EC]">
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < lives ? "fill-[#E54865] text-[#E54865]" : "text-[#E54865]/25"}`}
            />
          ))}
        </div>
      </div>

      {/* Arena box */}
      <div className="relative w-full h-[380px] rounded-3xl border-3 border-[#202033] bg-gradient-to-b from-[#FFF8F0] to-[#FFF0FC] overflow-hidden shadow-inner">
        {/* Danger line */}
        <div className="absolute bottom-6 left-0 right-0 border-t-2 border-dashed border-[#E54865]/50" />

        {orbs.map((orb) => {
          const isSel = selectedId === orb.id;
          const darkText = orb.color === "#FFD84D" || orb.color === "#16B5B9";
          return (
            <button
              key={orb.id}
              type="button"
              onClick={() => tapOrb(orb)}
              style={{
                left: `${orb.x}%`,
                top: `${orb.y}%`,
                backgroundColor: orb.color,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full font-display font-bold text-2xl border-3 shadow-md transition-transform cursor-pointer ${
                darkText ? "text-[#202033]" : "text-white"
              } ${isSel ? "scale-120 border-[#202033] ring-4 ring-white" : "border-[#202033]/80 hover:scale-105"}`}
            >
              {orb.value}
            </button>
          );
        })}

        {orbs.length === 0 && !ended && (
          <p className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[#8585A1]">
            Get ready... tap pairs summing to {target}!
          </p>
        )}
      </div>
      <p className="text-xs font-bold text-[#8585A1]">
        Score: {score} · Tap any 2 orbs that add up to {target}
      </p>
    </div>
  );
}
