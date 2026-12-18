"use client";

import React, { useEffect, useRef } from "react";
import { GameComponentProps } from "@/lib/types";

const W = 520;
const H = 380;

interface Rock {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
}

export function AsteroidsGame({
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

    const ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, angle: -Math.PI / 2, invuln: 90 };
    let bullets: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let rocks: Rock[] = [];
    let score = 0;
    let lives = 3;
    let running = true;
    let cooldown = 0;
    let raf = 0;
    const keys: Record<string, boolean> = {};
    const rockColors = ["#45DDE0", "#E65BD5", "#FFD84D"];

    const spawnWave = (count: number) => {
      for (let i = 0; i < count; i++) {
        let rx = Math.random() * W;
        let ry = Math.random() * H;
        if (Math.hypot(rx - ship.x, ry - ship.y) < 110) rx = (rx + W / 2) % W;
        const speed = 1.0 + Math.random() * (difficulty === "hard" ? 1.8 : 1.1);
        const a = Math.random() * Math.PI * 2;
        rocks.push({
          x: rx,
          y: ry,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          r: 28,
          color: rockColors[i % rockColors.length],
        });
      }
    };
    spawnWave(difficulty === "hard" ? 6 : difficulty === "medium" ? 5 : 4);
    onScoreChange(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(e.key)) e.preventDefault();
      keys[e.key.toLowerCase()] = true;
      if (e.key === "Shift") {
        ship.x = 60 + Math.random() * (W - 120);
        ship.y = 60 + Math.random() * (H - 120);
        ship.invuln = 60;
        sound("flip");
      }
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

      if (keys["arrowleft"] || keys["a"]) ship.angle -= 0.085;
      if (keys["arrowright"] || keys["d"]) ship.angle += 0.085;
      if (keys["arrowup"] || keys["w"]) {
        ship.vx += Math.cos(ship.angle) * 0.14;
        ship.vy += Math.sin(ship.angle) * 0.14;
      }
      ship.vx *= 0.985;
      ship.vy *= 0.985;
      ship.x = (ship.x + ship.vx + W) % W;
      ship.y = (ship.y + ship.vy + H) % H;
      if (ship.invuln > 0) ship.invuln--;

      if (cooldown > 0) cooldown--;
      if (keys[" "] && cooldown === 0) {
        bullets.push({
          x: ship.x + Math.cos(ship.angle) * 16,
          y: ship.y + Math.sin(ship.angle) * 16,
          vx: Math.cos(ship.angle) * 7.2 + ship.vx * 0.25,
          vy: Math.sin(ship.angle) * 7.2 + ship.vy * 0.25,
          life: 48,
        });
        sound("shoot");
        cooldown = 11;
      }

      // Draw bg
      ctx.fillStyle = "#16142E";
      ctx.fillRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      for (let i = 0; i < 24; i++) {
        ctx.fillRect((i * 89) % W, (i * 53) % H, 2, 2);
      }

      // Lives
      for (let i = 0; i < lives; i++) {
        ctx.fillStyle = "#45DDE0";
        ctx.beginPath();
        ctx.moveTo(22 + i * 20, 14);
        ctx.lineTo(15 + i * 20, 28);
        ctx.lineTo(29 + i * 20, 28);
        ctx.closePath();
        ctx.fill();
      }

      // Update bullets
      bullets = bullets.filter((b) => {
        b.x = (b.x + b.vx + W) % W;
        b.y = (b.y + b.vy + H) % H;
        b.life--;
        ctx.fillStyle = "#FFD84D";
        ctx.beginPath();
        ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
        ctx.fill();
        return b.life > 0;
      });

      // Rocks collision
      const nextRocks: Rock[] = [];
      for (const rock of rocks) {
        rock.x = (rock.x + rock.vx + W) % W;
        rock.y = (rock.y + rock.vy + H) % H;

        let hit = false;
        bullets = bullets.filter((b) => {
          if (hit) return true;
          if (Math.hypot(b.x - rock.x, b.y - rock.y) < rock.r) {
            hit = true;
            return false;
          }
          return true;
        });

        if (hit) {
          sound("explode");
          score += rock.r >= 24 ? 50 : rock.r >= 15 ? 80 : 120;
          onScoreChange(score);
          if (rock.r > 13) {
            for (let k = 0; k < 2; k++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 1.6 + Math.random() * 1.4;
              nextRocks.push({
                x: rock.x,
                y: rock.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                r: rock.r * 0.58,
                color: rock.color,
              });
            }
          }
          continue;
        }

        // Ship hit check
        if (ship.invuln === 0 && Math.hypot(ship.x - rock.x, ship.y - rock.y) < rock.r + 10) {
          lives--;
          sound("explode");
          if (lives <= 0) {
            running = false;
            sound("lose");
            onGameOver(score, { won: false, label: "Starfighter Destroyed!" });
            return;
          }
          ship.x = W / 2;
          ship.y = H / 2;
          ship.vx = 0;
          ship.vy = 0;
          ship.invuln = 110;
        }

        nextRocks.push(rock);
        ctx.strokeStyle = rock.color;
        ctx.fillStyle = "#292550";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          const rad = rock.r * (i % 2 === 0 ? 1 : 0.78);
          const px = rock.x + Math.cos(a) * rad;
          const py = rock.y + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      rocks = nextRocks;

      if (rocks.length === 0) {
        sound("win");
        score += 250;
        onScoreChange(score);
        spawnWave(5);
      }

      // Draw ship
      if (ship.invuln % 10 < 6) {
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(ship.angle);
        ctx.strokeStyle = "#45DDE0";
        ctx.fillStyle = "#FFFFFF";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-11, -9);
        ctx.lineTo(-7, 0);
        ctx.lineTo(-11, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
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
        <canvas ref={canvasRef} width={W} height={H} className="w-full max-w-[520px] h-auto block" />
      </div>
      <p className="text-xs font-bold text-[#8585A1]">
        ← / → Rotate · ↑ / W Thrust · Space Fire · Shift Hyperspace Warp
      </p>
    </div>
  );
}
