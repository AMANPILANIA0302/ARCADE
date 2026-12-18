"use client";

import React, { useEffect, useRef } from "react";
import { GameComponentProps } from "@/lib/types";

const W = 520;
const H = 380;

export function ZombieSurvivalGame({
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

    const player = { x: W / 2, y: H / 2, hp: 5, angle: 0, spreadTimer: 0 };
    const mouse = { x: W / 2 + 40, y: H / 2, down: false };
    const keys: Record<string, boolean> = {};
    let bullets: { x: number; y: number; vx: number; vy: number }[] = [];
    let zombies: { x: number; y: number; hp: number; spd: number }[] = [];
    let crates: { x: number; y: number; kind: "heal" | "spread" }[] = [];
    let score = 0;
    let frame = 0;
    let cooldown = 0;
    let running = true;
    let raf = 0;
    onScoreChange(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
      keys[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * W;
      mouse.y = ((e.clientY - rect.top) / rect.height) * H;
    };
    const onPointerDown = () => (mouse.down = true);
    const onPointerUp = () => (mouse.down = false);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    const loop = () => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (pausedRef.current) return;
      frame++;

      const moveSpd = 3.2;
      if (keys["w"] || keys["arrowup"]) player.y -= moveSpd;
      if (keys["s"] || keys["arrowdown"]) player.y += moveSpd;
      if (keys["a"] || keys["arrowleft"]) player.x -= moveSpd;
      if (keys["d"] || keys["arrowright"]) player.x += moveSpd;
      player.x = Math.max(20, Math.min(W - 20, player.x));
      player.y = Math.max(20, Math.min(H - 20, player.y));
      player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
      if (player.spreadTimer > 0) player.spreadTimer--;

      // Spawn zombies along edges
      const spawnRate = Math.max(32, (difficulty === "hard" ? 56 : difficulty === "medium" ? 72 : 90) - Math.floor(frame / 450));
      if (frame % spawnRate === 0) {
        const side = Math.floor(Math.random() * 4);
        const zx = side === 0 ? 0 : side === 1 ? W : Math.random() * W;
        const zy = side === 2 ? 0 : side === 3 ? H : Math.random() * H;
        zombies.push({
          x: zx,
          y: zy,
          hp: frame > 900 ? 2 : 1,
          spd: (difficulty === "hard" ? 1.45 : difficulty === "medium" ? 1.15 : 0.9) + Math.random() * 0.3,
        });
      }

      // Shooting (auto-fire gentle or fast when held)
      if (cooldown > 0) cooldown--;
      if (cooldown === 0 && (mouse.down || keys[" "] || zombies.length > 0)) {
        const angles = player.spreadTimer > 0 ? [player.angle - 0.18, player.angle, player.angle + 0.18] : [player.angle];
        for (const a of angles) {
          bullets.push({
            x: player.x + Math.cos(a) * 18,
            y: player.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 7.5,
            vy: Math.sin(a) * 7.5,
          });
        }
        sound("shoot");
        cooldown = mouse.down || keys[" "] ? 11 : 19;
      }

      // Sunny courtyard background
      ctx.fillStyle = "#E8F8EE";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(33,161,121,0.14)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Crates
      crates = crates.filter((c) => {
        ctx.fillStyle = c.kind === "heal" ? "#FFFFFF" : "#FFD84D";
        ctx.strokeStyle = c.kind === "heal" ? "#FF5E7E" : "#202033";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(c.x - 10, c.y - 10, 20, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = c.kind === "heal" ? "#FF5E7E" : "#202033";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(c.kind === "heal" ? "+" : "★", c.x, c.y + 4.5);

        if (Math.hypot(c.x - player.x, c.y - player.y) < 26) {
          sound("coin");
          if (c.kind === "heal") player.hp = Math.min(5, player.hp + 1);
          else player.spreadTimer = 260;
          return false;
        }
        return true;
      });

      // Bullets
      bullets = bullets.filter((b) => {
        b.x += b.vx;
        b.y += b.vy;
        ctx.fillStyle = "#FFD84D";
        ctx.strokeStyle = "#202033";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        return b.x > -10 && b.x < W + 10 && b.y > -10 && b.y < H + 10;
      });

      // Zombies
      zombies = zombies.filter((z) => {
        const ang = Math.atan2(player.y - z.y, player.x - z.x);
        z.x += Math.cos(ang) * z.spd;
        z.y += Math.sin(ang) * z.spd;

        let killed = false;
        bullets = bullets.filter((b) => {
          if (killed) return true;
          if (Math.hypot(b.x - z.x, b.y - z.y) < 18) {
            z.hp--;
            if (z.hp <= 0) {
              killed = true;
              score += 25;
              onScoreChange(score);
              sound("explode");
              if (Math.random() < 0.14) {
                crates.push({ x: z.x, y: z.y, kind: Math.random() < 0.55 ? "heal" : "spread" });
              }
            }
            return false;
          }
          return true;
        });
        if (killed) return false;

        if (Math.hypot(z.x - player.x, z.y - player.y) < 26) {
          player.hp--;
          sound("wrong");
          if (player.hp <= 0) {
            running = false;
            sound("lose");
            onGameOver(score, { won: false, label: "Overrun by Zombies!" });
          }
          return false;
        }

        ctx.fillStyle = z.hp > 1 ? "#1D8A6B" : "#52C47C";
        ctx.strokeStyle = "#202033";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(z.x, z.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#202033";
        ctx.fillRect(z.x - 5, z.y - 4, 3, 3);
        ctx.fillRect(z.x + 2, z.y - 4, 3, 3);
        return true;
      });

      // Player
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.angle);
      ctx.fillStyle = "#202033";
      ctx.fillRect(8, -4, 18, 8);
      ctx.fillStyle = "#7765E3";
      ctx.strokeStyle = "#202033";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // HP hearts
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i < player.hp ? "#FF5E7E" : "rgba(255,94,126,0.22)";
        ctx.beginPath();
        ctx.arc(22 + i * 20, 20, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    raf = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [difficulty, restartSignal, onScoreChange, onGameOver, sound]);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="game-canvas-frame rounded-3xl overflow-hidden border-4 border-[#202033] shadow-2xl">
        <canvas ref={canvasRef} width={W} height={H} className="w-full max-w-[520px] h-auto block cursor-crosshair" />
      </div>
      <p className="text-xs font-bold text-[#8585A1]">
        WASD / Arrows to move · Aim with mouse · Grab + Medkits &amp; ★ Triple-Fire Crates!
      </p>
    </div>
  );
}
