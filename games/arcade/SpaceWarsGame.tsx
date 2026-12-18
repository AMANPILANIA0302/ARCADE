"use client";

import React, { useEffect, useRef } from "react";
import { GameComponentProps } from "@/lib/types";

const W = 520;
const H = 380;

export function SpaceWarsGame({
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

    let shipX = W / 2;
    let bullets: { x: number; y: number }[] = [];
    let enemyBullets: { x: number; y: number }[] = [];
    let aliens: { x: number; y: number; alive: boolean; color: string; pts: number }[] = [];
    let shields = [
      { x: 96, hp: 5 },
      { x: 242, hp: 5 },
      { x: 388, hp: 5 },
    ];
    let dir = 1;
    let alienSpeed = difficulty === "hard" ? 1.45 : difficulty === "medium" ? 1.05 : 0.78;
    let score = 0;
    let lives = 3;
    let cooldown = 0;
    let running = true;
    let raf = 0;
    const keys: Record<string, boolean> = {};

    const spawnAliens = () => {
      aliens = [];
      const rows = 4;
      const cols = 8;
      const colors = ["#E65BD5", "#45DDE0", "#FFD84D", "#7765E3"];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          aliens.push({
            x: 68 + c * 48,
            y: 52 + r * 34,
            alive: true,
            color: colors[r % colors.length],
            pts: (rows - r) * 20,
          });
        }
      }
    };
    spawnAliens();
    onScoreChange(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
      keys[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      shipX = Math.max(24, Math.min(W - 24, ((e.clientX - rect.left) / rect.width) * W));
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointermove", onPointerMove);

    const loop = () => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (pausedRef.current) return;

      if (keys["arrowleft"] || keys["a"]) shipX = Math.max(24, shipX - 5.5);
      if (keys["arrowright"] || keys["d"]) shipX = Math.min(W - 24, shipX + 5.5);

      if (cooldown > 0) cooldown--;
      if (cooldown === 0) {
        bullets.push({ x: shipX, y: H - 46 });
        sound("shoot");
        cooldown = keys[" "] ? 14 : 26;
      }

      ctx.fillStyle = "#171430";
      ctx.fillRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      for (let i = 0; i < 20; i++) ctx.fillRect((i * 113) % W, (i * 67) % H, 2, 2);

      // Move aliens
      let edgeHit = false;
      const aliveAliens = aliens.filter((a) => a.alive);
      aliveAliens.forEach((a) => {
        a.x += dir * alienSpeed;
        if (a.x > W - 28 || a.x < 28) edgeHit = true;
      });
      if (edgeHit) {
        dir *= -1;
        aliveAliens.forEach((a) => (a.y += 14));
      }

      // Enemy shoots occasionally
      if (aliveAliens.length > 0 && Math.random() < (difficulty === "hard" ? 0.032 : 0.018)) {
        const shooter = aliveAliens[Math.floor(Math.random() * aliveAliens.length)];
        enemyBullets.push({ x: shooter.x, y: shooter.y + 12 });
      }

      // Draw aliens
      aliveAliens.forEach((a) => {
        if (a.y >= H - 72) {
          running = false;
          sound("lose");
          onGameOver(score, { won: false, label: "Aliens Breached Orbit!" });
        }
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.roundRect(a.x - 13, a.y - 8, 26, 16, 4);
        ctx.fill();
        ctx.fillStyle = "#171430";
        ctx.fillRect(a.x - 7, a.y - 3, 4, 4);
        ctx.fillRect(a.x + 3, a.y - 3, 4, 4);
      });

      // Shields
      shields.forEach((s) => {
        if (s.hp <= 0) return;
        ctx.fillStyle = `rgba(33,161,121,${0.35 + s.hp * 0.13})`;
        ctx.beginPath();
        ctx.roundRect(s.x - 24, H - 84, 48, 16, 5);
        ctx.fill();
      });

      // Player bullets
      bullets = bullets.filter((b) => {
        b.y -= 7;
        ctx.fillStyle = "#FFD84D";
        ctx.fillRect(b.x - 2, b.y - 8, 4, 12);

        for (const a of aliens) {
          if (a.alive && Math.abs(b.x - a.x) < 16 && Math.abs(b.y - a.y) < 12) {
            a.alive = false;
            score += a.pts;
            onScoreChange(score);
            sound("explode");
            return false;
          }
        }
        return b.y > 0;
      });

      // Enemy bullets
      enemyBullets = enemyBullets.filter((b) => {
        b.y += 4.2;
        ctx.fillStyle = "#FF5E7E";
        ctx.fillRect(b.x - 2.5, b.y - 5, 5, 10);

        for (const s of shields) {
          if (s.hp > 0 && Math.abs(b.x - s.x) < 26 && b.y >= H - 86 && b.y <= H - 68) {
            s.hp--;
            sound("bounce");
            return false;
          }
        }
        if (Math.abs(b.x - shipX) < 18 && b.y >= H - 46 && b.y <= H - 24) {
          lives--;
          sound("explode");
          if (lives <= 0) {
            running = false;
            sound("lose");
            onGameOver(score, { won: false, label: "Cruiser Destroyed!" });
          }
          return false;
        }
        return b.y < H;
      });

      // Next wave
      if (aliens.every((a) => !a.alive)) {
        sound("win");
        score += 200;
        alienSpeed += 0.28;
        onScoreChange(score);
        spawnAliens();
      }

      // Draw Ship
      ctx.fillStyle = "#FFD84D";
      ctx.beginPath();
      ctx.moveTo(shipX, H - 44);
      ctx.lineTo(shipX - 18, H - 22);
      ctx.lineTo(shipX + 18, H - 22);
      ctx.closePath();
      ctx.fill();

      // Lives indicator
      for (let i = 0; i < lives; i++) {
        ctx.fillStyle = "#45DDE0";
        ctx.fillRect(20 + i * 18, 16, 12, 6);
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
        Auto-fire active! Move mouse / touch / ← → keys · Hold Space for rapid laser
      </p>
    </div>
  );
}
