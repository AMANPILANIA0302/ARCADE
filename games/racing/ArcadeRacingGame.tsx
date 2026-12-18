"use client";

import React, { useEffect, useRef } from "react";
import { GameComponentProps } from "@/lib/types";

const W = 460;
const H = 400;

export function ArcadeRacingGame({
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
  const steerRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const roadLeft = 86;
    const roadRight = W - 86;
    let carX = W / 2 - 20;
    const carY = H - 88;
    const carW = 40;
    const carH = 62;
    let roadOffset = 0;
    let speed = difficulty === "hard" ? 6.2 : difficulty === "medium" ? 4.9 : 3.9;
    let turbo = 0;
    let score = 0;
    let frame = 0;
    let running = true;
    let raf = 0;
    const keys: Record<string, boolean> = {};

    let rivals: { x: number; y: number; color: string; spd: number }[] = [];
    let coins: { x: number; y: number }[] = [];
    let boosts: { x: number; y: number }[] = [];
    const rivalColors = ["#45DDE0", "#7765E3", "#FFD84D", "#E65BD5"];
    onScoreChange(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(e.key)) e.preventDefault();
      keys[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const loop = () => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (pausedRef.current) return;
      frame++;

      const curSpeed = speed + (turbo > 0 ? 3.5 : 0) + Math.min(3.5, frame / 900);
      if (turbo > 0) turbo--;
      roadOffset = (roadOffset + curSpeed) % 44;

      if (keys["arrowleft"] || keys["a"] || steerRef.current < 0) carX -= 5.8;
      if (keys["arrowright"] || keys["d"] || steerRef.current > 0) carX += 5.8;
      carX = Math.max(roadLeft + 6, Math.min(roadRight - carW - 6, carX));

      // Spawns
      if (frame % Math.max(30, 58 - Math.floor(frame / 300)) === 0) {
        const lx = roadLeft + 18 + Math.random() * (roadRight - roadLeft - 76);
        rivals.push({
          x: lx,
          y: -70,
          color: rivalColors[Math.floor(Math.random() * rivalColors.length)],
          spd: 0.65 + Math.random() * 0.25,
        });
      }
      if (frame % 75 === 0) {
        coins.push({
          x: roadLeft + 26 + Math.random() * (roadRight - roadLeft - 52),
          y: -24,
        });
      }
      if (frame % 200 === 0) {
        boosts.push({
          x: roadLeft + 26 + Math.random() * (roadRight - roadLeft - 52),
          y: -40,
        });
      }

      // Draw coastal grass & shoulders
      ctx.fillStyle = "#34D399";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#2A9D8F";
      for (let y = -44; y < H + 44; y += 44) {
        ctx.fillRect(0, y + roadOffset, 24, 22);
        ctx.fillRect(W - 24, y + roadOffset, 24, 22);
      }

      // Draw asphalt
      ctx.fillStyle = "#32324A";
      ctx.fillRect(roadLeft, 0, roadRight - roadLeft, H);

      // Curb stripes
      for (let y = -44; y < H + 44; y += 44) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(roadLeft - 8, y + roadOffset, 8, 22);
        ctx.fillRect(roadRight, y + roadOffset, 8, 22);
        ctx.fillStyle = "#FF5E7E";
        ctx.fillRect(roadLeft - 8, y + roadOffset + 22, 8, 22);
        ctx.fillRect(roadRight, y + roadOffset + 22, 8, 22);
      }

      // Lane dashes
      ctx.fillStyle = "#FFD84D";
      const mid1 = roadLeft + (roadRight - roadLeft) / 3;
      const mid2 = roadLeft + ((roadRight - roadLeft) * 2) / 3;
      for (let y = -44; y < H + 44; y += 44) {
        ctx.fillRect(mid1 - 3, y + roadOffset, 6, 24);
        ctx.fillRect(mid2 - 3, y + roadOffset, 6, 24);
      }

      // Boost pads
      boosts = boosts.filter((b) => {
        b.y += curSpeed;
        ctx.fillStyle = "#45DDE0";
        ctx.beginPath();
        ctx.roundRect(b.x - 16, b.y - 18, 32, 36, 8);
        ctx.fill();
        ctx.fillStyle = "#202033";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("▲", b.x, b.y + 6);
        if (Math.abs(b.x - (carX + carW / 2)) < 30 && Math.abs(b.y - (carY + carH / 2)) < 38) {
          turbo = 95;
          score += 60;
          sound("coin");
          return false;
        }
        return b.y < H + 50;
      });

      // Coins
      coins = coins.filter((c) => {
        c.y += curSpeed;
        ctx.fillStyle = "#FFD84D";
        ctx.beginPath();
        ctx.arc(c.x, c.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#202033";
        ctx.lineWidth = 2;
        ctx.stroke();
        if (Math.hypot(c.x - (carX + carW / 2), c.y - (carY + carH / 2)) < 32) {
          score += 40;
          sound("eat");
          return false;
        }
        return c.y < H + 40;
      });

      // Rivals
      rivals = rivals.filter((rv) => {
        rv.y += curSpeed * rv.spd;
        // Draw rival
        ctx.fillStyle = rv.color;
        ctx.beginPath();
        ctx.roundRect(rv.x, rv.y, 38, 56, 10);
        ctx.fill();
        ctx.fillStyle = "#202033";
        ctx.fillRect(rv.x + 6, rv.y + 12, 26, 14);

        // Collision
        if (
          carX + 6 < rv.x + 32 &&
          carX + carW - 6 > rv.x + 6 &&
          carY + 6 < rv.y + 50 &&
          carY + carH - 6 > rv.y + 6
        ) {
          running = false;
          sound("explode");
          sound("lose");
          onGameOver(score, { won: false, label: "Crashed into Traffic!" });
          return false;
        }
        return rv.y < H + 80;
      });

      // Draw Player Car
      if (turbo > 0) {
        ctx.fillStyle = "#45DDE0";
        ctx.beginPath();
        ctx.moveTo(carX + 8, carY + carH);
        ctx.lineTo(carX + carW / 2, carY + carH + 22 + Math.random() * 10);
        ctx.lineTo(carX + carW - 8, carY + carH);
        ctx.fill();
      }
      ctx.fillStyle = "#FF5E7E";
      ctx.beginPath();
      ctx.roundRect(carX, carY, carW, carH, 11);
      ctx.fill();
      ctx.strokeStyle = "#202033";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#FFD84D";
      ctx.beginPath();
      ctx.roundRect(carX + 7, carY + 12, carW - 14, 16, 4);
      ctx.fill();

      if (frame % 6 === 0) {
        score += turbo > 0 ? 5 : 2;
        onScoreChange(score);
      }

      if (turbo > 0) {
        ctx.fillStyle = "#202033";
        ctx.beginPath();
        ctx.roundRect(W / 2 - 48, 12, 96, 22, 11);
        ctx.fill();
        ctx.fillStyle = "#45DDE0";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("TURBO BOOST!", W / 2, 27);
      }
    };

    raf = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [difficulty, restartSignal, onScoreChange, onGameOver, sound]);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="game-canvas-frame rounded-3xl overflow-hidden border-4 border-[#202033] shadow-2xl">
        <canvas ref={canvasRef} width={W} height={H} className="w-full max-w-[460px] h-auto block" />
      </div>
      <div className="flex items-center gap-3 sm:hidden">
        <button
          type="button"
          onPointerDown={() => (steerRef.current = -1)}
          onPointerUp={() => (steerRef.current = 0)}
          onPointerLeave={() => (steerRef.current = 0)}
          className="px-8 py-3 rounded-2xl bg-white border-2 border-[#202033] font-bold"
        >
          ← Left
        </button>
        <button
          type="button"
          onPointerDown={() => (steerRef.current = 1)}
          onPointerUp={() => (steerRef.current = 0)}
          onPointerLeave={() => (steerRef.current = 0)}
          className="px-8 py-3 rounded-2xl bg-white border-2 border-[#202033] font-bold"
        >
          Right →
        </button>
      </div>
      <p className="text-xs font-bold text-[#8585A1]">
        ← / → or A / D to steer · Hit cyan Turbo Strips &amp; grab gold coins!
      </p>
    </div>
  );
}
