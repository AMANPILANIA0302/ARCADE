"use client";

import React, { useEffect, useRef } from "react";
import { GameComponentProps } from "@/lib/types";

const W = 540;
const H = 300;
const GROUND_Y = 248;

export function EndlessRunnerGame({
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
  const actionRef = useRef<{ jump: () => void; duck: (d: boolean) => void } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const player = { x: 84, y: GROUND_Y - 40, vy: 0, w: 32, h: 40, jumps: 0, duck: false };
    let obstacles: { x: number; y: number; w: number; h: number; kind: "cactus" | "drone" }[] = [];
    let coins: { x: number; y: number }[] = [];
    let speed = difficulty === "hard" ? 6.4 : difficulty === "medium" ? 5.2 : 4.3;
    let score = 0;
    let frame = 0;
    let running = true;
    let raf = 0;
    onScoreChange(0);

    const jump = () => {
      if (pausedRef.current || !running) return;
      if (player.jumps < 2) {
        player.vy = player.jumps === 0 ? -11.8 : -10.2;
        player.jumps++;
        sound("jump");
      }
    };
    const duck = (d: boolean) => {
      player.duck = d;
    };
    actionRef.current = { jump, duck };

    const onKeyDown = (e: KeyboardEvent) => {
      if ([" ", "ArrowUp", "ArrowDown"].includes(e.key)) e.preventDefault();
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w") jump();
      if (e.key === "ArrowDown" || e.key === "s") duck(true);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "s") duck(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const loop = () => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (pausedRef.current) return;
      frame++;

      const curSpeed = speed + Math.min(4.2, frame / 700);
      const targetH = player.duck ? 24 : 40;
      player.h = targetH;

      // Physics
      player.vy += 0.58;
      player.y += player.vy;
      if (player.y >= GROUND_Y - player.h) {
        player.y = GROUND_Y - player.h;
        player.vy = 0;
        player.jumps = 0;
      }

      if (frame % Math.max(46, 86 - Math.floor(frame / 260)) === 0) {
        const isDrone = frame > 180 && Math.random() < 0.35;
        obstacles.push(
          isDrone
            ? { x: W + 20, y: GROUND_Y - 56, w: 34, h: 20, kind: "drone" }
            : { x: W + 20, y: GROUND_Y - 34, w: 22, h: 34, kind: "cactus" }
        );
      }
      if (frame % 95 === 0) {
        coins.push({ x: W + 20, y: GROUND_Y - 68 - Math.random() * 60 });
      }

      // Sky gradient (shifts slightly with distance)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, "#E0F2FE");
      skyGrad.addColorStop(1, "#FEF3C7");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Sun
      ctx.fillStyle = "#FFD84D";
      ctx.beginPath();
      ctx.arc(460, 62, 28, 0, Math.PI * 2);
      ctx.fill();

      // Parallax clouds
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 170 - frame * 0.6) % (W + 140) + (W + 140)) % (W + 140) - 60;
        ctx.beginPath();
        ctx.roundRect(cx, 48 + (i % 2) * 32, 68, 22, 11);
        ctx.fill();
      }

      // Ground
      ctx.fillStyle = "#21A179";
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
      ctx.fillStyle = "#34D399";
      ctx.fillRect(0, GROUND_Y, W, 8);

      // Coins
      coins = coins.filter((c) => {
        c.x -= curSpeed;
        ctx.fillStyle = "#FFD84D";
        ctx.beginPath();
        ctx.arc(c.x, c.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#202033";
        ctx.lineWidth = 2;
        ctx.stroke();
        if (
          c.x > player.x - 10 &&
          c.x < player.x + player.w + 10 &&
          c.y > player.y - 10 &&
          c.y < player.y + player.h + 10
        ) {
          score += 50;
          onScoreChange(score);
          sound("coin");
          return false;
        }
        return c.x > -30;
      });

      // Obstacles
      obstacles = obstacles.filter((o) => {
        o.x -= curSpeed;
        if (o.kind === "cactus") {
          ctx.fillStyle = "#FF5E7E";
          ctx.beginPath();
          ctx.roundRect(o.x, o.y, o.w, o.h, 6);
          ctx.fill();
          ctx.strokeStyle = "#202033";
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.fillStyle = "#202033";
          ctx.beginPath();
          ctx.roundRect(o.x, o.y, o.w, o.h, 8);
          ctx.fill();
          ctx.fillStyle = "#45DDE0";
          ctx.fillRect(o.x + 6, o.y + 6, 8, 8);
        }

        if (
          player.x + 4 < o.x + o.w - 4 &&
          player.x + player.w - 4 > o.x + 4 &&
          player.y + 4 < o.y + o.h - 4 &&
          player.y + player.h - 2 > o.y + 4
        ) {
          running = false;
          sound("lose");
          onGameOver(score, { won: false, label: "Tripped on Obstacle!" });
          return false;
        }
        return o.x > -50;
      });

      // Draw Player
      ctx.fillStyle = "#7765E3";
      ctx.beginPath();
      ctx.roundRect(player.x, player.y, player.w, player.h, 10);
      ctx.fill();
      ctx.strokeStyle = "#202033";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(player.x + 22, player.y + 11, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#202033";
      ctx.beginPath();
      ctx.arc(player.x + 23.5, player.y + 11, 2, 0, Math.PI * 2);
      ctx.fill();

      if (frame % 5 === 0) {
        score += 2;
        onScoreChange(score);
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
      <div
        className="game-canvas-frame rounded-3xl overflow-hidden border-4 border-[#202033] shadow-2xl cursor-pointer"
        onClick={() => actionRef.current?.jump()}
      >
        <canvas ref={canvasRef} width={W} height={H} className="w-full max-w-[540px] h-auto block" />
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => actionRef.current?.jump()}
          className="px-6 py-2.5 rounded-2xl bg-[#7765E3] text-white font-bold text-sm cursor-pointer active:scale-95"
        >
          Jump (Double!)
        </button>
        <button
          type="button"
          onPointerDown={() => actionRef.current?.duck(true)}
          onPointerUp={() => actionRef.current?.duck(false)}
          onPointerLeave={() => actionRef.current?.duck(false)}
          className="px-6 py-2.5 rounded-2xl bg-white border-2 border-[#202033] font-bold text-sm cursor-pointer active:scale-95"
        >
          Duck
        </button>
      </div>
    </div>
  );
}
