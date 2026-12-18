"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { GameComponentProps } from "@/lib/types";

const W = 400;
const H = 400;
const LANES = 4;
const LANE_W = 72;
const ROAD_X = (W - LANES * LANE_W) / 2;

export function CarDodgerGame({
  difficulty,
  paused,
  onScoreChange,
  onGameOver,
  restartSignal,
  sound,
}: GameComponentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const laneRef = useRef(1);

  const shiftLane = useCallback(
    (delta: number) => {
      laneRef.current = Math.max(0, Math.min(LANES - 1, laneRef.current + delta));
      sound("click");
    },
    [sound]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    laneRef.current = 1;
    let displayX = ROAD_X + laneRef.current * LANE_W + LANE_W / 2;
    let shield = false;
    let score = 0;
    let frame = 0;
    let dashOff = 0;
    let running = true;
    let raf = 0;
    let items: { lane: number; y: number; kind: "car" | "coin" | "shield"; color: string }[] = [];
    const baseSpeed = difficulty === "hard" ? 5.8 : difficulty === "medium" ? 4.6 : 3.6;
    onScoreChange(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowLeft" || e.key === "a") shiftLane(-1);
      if (e.key === "ArrowRight" || e.key === "d") shiftLane(1);
    };
    window.addEventListener("keydown", onKeyDown);

    const loop = () => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (pausedRef.current) return;
      frame++;

      const spd = baseSpeed + Math.min(3.2, frame / 1000);
      dashOff = (dashOff + spd) % 36;
      const targetX = ROAD_X + laneRef.current * LANE_W + LANE_W / 2;
      displayX += (targetX - displayX) * 0.28;

      if (frame % Math.max(24, 42 - Math.floor(frame / 400)) === 0) {
        const lane = Math.floor(Math.random() * LANES);
        const roll = Math.random();
        const kind = roll < 0.14 ? "shield" : roll < 0.38 ? "coin" : "car";
        items.push({
          lane,
          y: -50,
          kind,
          color: ["#7765E3", "#FFD84D", "#45DDE0", "#E65BD5"][Math.floor(Math.random() * 4)],
        });
      }

      // Draw bg
      ctx.fillStyle = "#FFEDD5";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#2E2E44";
      ctx.fillRect(ROAD_X, 0, LANES * LANE_W, H);

      // Lane dividers
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 3;
      ctx.setLineDash([18, 18]);
      ctx.lineDashOffset = -dashOff;
      for (let i = 1; i < LANES; i++) {
        ctx.beginPath();
        ctx.moveTo(ROAD_X + i * LANE_W, 0);
        ctx.lineTo(ROAD_X + i * LANE_W, H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      const py = H - 72;

      items = items.filter((it) => {
        it.y += spd;
        const ix = ROAD_X + it.lane * LANE_W + LANE_W / 2;
        if (it.kind === "car") {
          ctx.fillStyle = it.color;
          ctx.beginPath();
          ctx.roundRect(ix - 19, it.y - 26, 38, 52, 9);
          ctx.fill();
          ctx.fillStyle = "#202033";
          ctx.fillRect(ix - 13, it.y - 12, 26, 12);
        } else if (it.kind === "coin") {
          ctx.fillStyle = "#FFD84D";
          ctx.beginPath();
          ctx.arc(ix, it.y, 12, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(69,221,224,0.35)";
          ctx.strokeStyle = "#45DDE0";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ix, it.y, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        const hit = Math.abs(ix - displayX) < 30 && Math.abs(it.y - py) < 42;
        if (hit) {
          if (it.kind === "coin") {
            score += 50;
            onScoreChange(score);
            sound("coin");
            return false;
          }
          if (it.kind === "shield") {
            shield = true;
            sound("match");
            return false;
          }
          if (shield) {
            shield = false;
            sound("bounce");
            return false;
          }
          running = false;
          sound("explode");
          sound("lose");
          onGameOver(score, { won: false, label: "Bumper Crash!" });
          return false;
        }
        return it.y < H + 60;
      });

      // Player car
      if (shield) {
        ctx.strokeStyle = "#45DDE0";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(displayX, py, 34, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#FF6B6B";
      ctx.beginPath();
      ctx.roundRect(displayX - 19, py - 26, 38, 52, 10);
      ctx.fill();
      ctx.strokeStyle = "#202033";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#45DDE0";
      ctx.fillRect(displayX - 12, py - 14, 24, 13);

      if (frame % 8 === 0) {
        score += 3;
        onScoreChange(score);
      }
    };

    raf = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [difficulty, restartSignal, onScoreChange, onGameOver, sound, shiftLane]);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="game-canvas-frame rounded-3xl overflow-hidden border-4 border-[#202033] shadow-2xl">
        <canvas ref={canvasRef} width={W} height={H} className="w-full max-w-[400px] h-auto block" />
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => shiftLane(-1)} className="px-6 py-2.5 rounded-2xl bg-white border-2 border-[#202033] font-bold text-sm cursor-pointer active:scale-95">
          ← Lane
        </button>
        <button type="button" onClick={() => shiftLane(1)} className="px-6 py-2.5 rounded-2xl bg-white border-2 border-[#202033] font-bold text-sm cursor-pointer active:scale-95">
          Lane →
        </button>
      </div>
    </div>
  );
}
