"use client";

import React, { useEffect, useRef } from "react";
import { GameComponentProps } from "@/lib/types";

const W = 520;
const H = 380;

export function BreakoutGame({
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rows = difficulty === "hard" ? 6 : difficulty === "medium" ? 5 : 4;
    const cols = 8;
    const colors = ["#E65BD5", "#FF5E7E", "#FFD84D", "#45DDE0", "#7765E3", "#34D399"];

    let bricks: { x: number; y: number; w: number; h: number; alive: boolean; color: string }[] = [];
    const buildBricks = () => {
      bricks = [];
      const pad = 8;
      const offsetX = 22;
      const offsetY = 44;
      const bw = (W - offsetX * 2 - pad * (cols - 1)) / cols;
      const bh = 20;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          bricks.push({
            x: offsetX + c * (bw + pad),
            y: offsetY + r * (bh + pad),
            w: bw,
            h: bh,
            alive: true,
            color: colors[r % colors.length],
          });
        }
      }
    };
    buildBricks();

    let paddleW = difficulty === "easy" ? 112 : difficulty === "medium" ? 94 : 78;
    let paddleX = (W - paddleW) / 2;
    const paddleY = H - 28;
    const paddleH = 13;

    const baseSpeed = difficulty === "hard" ? 4.8 : difficulty === "medium" ? 4.0 : 3.3;
    let balls = [{ x: W / 2, y: paddleY - 12, vx: baseSpeed * 0.75, vy: -baseSpeed }];
    let powerups: { x: number; y: number; kind: "wide" | "multi" }[] = [];
    let score = 0;
    let lives = 3;
    let running = true;
    let keys = { left: false, right: false };
    let raf = 0;
    onScoreChange(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d") keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d") keys.right = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * W;
      paddleX = Math.max(0, Math.min(W - paddleW, x - paddleW / 2));
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointermove", onPointerMove);

    const loop = () => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (pausedRef.current) return;

      if (keys.left) paddleX = Math.max(0, paddleX - 7);
      if (keys.right) paddleX = Math.min(W - paddleW, paddleX + 7);

      // Background
      ctx.fillStyle = "#1D1B38";
      ctx.fillRect(0, 0, W, H);

      // Lives indicator
      for (let i = 0; i < lives; i++) {
        ctx.fillStyle = "#FF5E7E";
        ctx.beginPath();
        ctx.arc(24 + i * 18, 20, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw bricks
      bricks.forEach((b) => {
        if (!b.alive) return;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 5);
        ctx.fill();
      });

      // Powerups
      powerups = powerups.filter((p) => {
        p.y += 2.4;
        ctx.fillStyle = p.kind === "wide" ? "#45DDE0" : "#FFD84D";
        ctx.beginPath();
        ctx.roundRect(p.x - 10, p.y - 7, 20, 14, 7);
        ctx.fill();
        ctx.fillStyle = "#202033";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.kind === "wide" ? "W" : "+", p.x, p.y + 3.5);

        if (p.y >= paddleY - 6 && p.y <= paddleY + paddleH && p.x >= paddleX && p.x <= paddleX + paddleW) {
          sound("coin");
          if (p.kind === "wide") paddleW = Math.min(160, paddleW + 26);
          else if (balls.length < 3) {
            balls.push({ x: paddleX + paddleW / 2, y: paddleY - 12, vx: -baseSpeed * 0.7, vy: -baseSpeed });
          }
          return false;
        }
        return p.y < H + 12;
      });

      // Update balls
      const nextBalls: typeof balls = [];
      for (const ball of balls) {
        ball.x += ball.vx;
        ball.y += ball.vy;

        if (ball.x <= 8 || ball.x >= W - 8) {
          ball.vx *= -1;
          sound("bounce");
        }
        if (ball.y <= 8) {
          ball.vy *= -1;
          sound("bounce");
        }

        // Paddle collision
        if (
          ball.vy > 0 &&
          ball.y + 8 >= paddleY &&
          ball.y - 8 <= paddleY + paddleH &&
          ball.x >= paddleX - 4 &&
          ball.x <= paddleX + paddleW + 4
        ) {
          const hit = (ball.x - (paddleX + paddleW / 2)) / (paddleW / 2);
          ball.vx = hit * baseSpeed * 1.15;
          ball.vy = -Math.abs(ball.vy);
          sound("bounce");
        }

        // Brick collision
        for (const b of bricks) {
          if (!b.alive) continue;
          if (ball.x + 7 > b.x && ball.x - 7 < b.x + b.w && ball.y + 7 > b.y && ball.y - 7 < b.y + b.h) {
            b.alive = false;
            ball.vy *= -1;
            score += 25;
            onScoreChange(score);
            sound("pop");
            if (Math.random() < 0.18) {
              powerups.push({ x: b.x + b.w / 2, y: b.y + b.h, kind: Math.random() < 0.5 ? "wide" : "multi" });
            }
            break;
          }
        }

        if (ball.y <= H + 14) {
          nextBalls.push(ball);
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, 7.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      balls = nextBalls;

      // Draw paddle
      ctx.fillStyle = "#7765E3";
      ctx.beginPath();
      ctx.roundRect(paddleX, paddleY, paddleW, paddleH, 7);
      ctx.fill();
      ctx.strokeStyle = "#45DDE0";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Check win wave
      if (bricks.every((b) => !b.alive)) {
        sound("win");
        score += 200;
        onScoreChange(score);
        buildBricks();
        balls = [{ x: W / 2, y: paddleY - 12, vx: baseSpeed * 0.85, vy: -baseSpeed * 1.05 }];
      }

      // Check lost balls
      if (balls.length === 0) {
        lives--;
        if (lives <= 0) {
          running = false;
          sound("lose");
          onGameOver(score, { won: false, label: "All Balls Lost!" });
          return;
        }
        sound("wrong");
        balls = [{ x: paddleX + paddleW / 2, y: paddleY - 12, vx: baseSpeed * 0.75, vy: -baseSpeed }];
      }
    };

    raf = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointermove", onPointerMove);
    };
  }, [difficulty, restartSignal, onScoreChange, onGameOver, sound]);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="game-canvas-frame rounded-3xl overflow-hidden border-4 border-[#202033] shadow-2xl">
        <canvas ref={canvasRef} width={W} height={H} className="w-full max-w-[520px] h-auto block cursor-ew-resize" />
      </div>
      <p className="text-xs font-bold text-[#8585A1]">
        Move mouse / touch / ← → keys to slide paddle · Catch W (Wide) &amp; + (Multi-Ball)!
      </p>
    </div>
  );
}
