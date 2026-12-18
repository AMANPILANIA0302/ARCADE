"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

// 1 = wall, 0 = dot, 2 = empty, 3 = power orb
const RAW_MAP = [
  "111111111111111",
  "130000010000031",
  "101110111011101",
  "100000000000001",
  "101101121101101",
  "200001222100002",
  "101101111101101",
  "100000000000001",
  "101110111011101",
  "130000020000031",
  "111111111111111",
];

const ROWS = RAW_MAP.length;
const COLS = RAW_MAP[0].length;
const TILE = 32;

export function MazeChaseGame({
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
  const nextDirRef = useRef({ dr: 0, dc: 1 });

  const steer = useCallback((dr: number, dc: number) => {
    nextDirRef.current = { dr, dc };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let grid = RAW_MAP.map((row) => row.split("").map((ch) => parseInt(ch, 10)));
    let player = { r: 9, c: 7, dr: 0, dc: 1 };
    nextDirRef.current = { dr: 0, dc: 1 };

    let ghosts = [
      { r: 5, c: 6, color: "#E65BD5", dr: 0, dc: 1 },
      { r: 5, c: 7, color: "#45DDE0", dr: -1, dc: 0 },
      { r: 5, c: 8, color: "#FF5E7E", dr: 0, dc: -1 },
    ];
    let frightTimer = 0;
    let score = 0;
    let lives = 3;
    let mouth = 0;
    let alive = true;
    onScoreChange(0);

    const canWalk = (r: number, c: number) => {
      if (r < 0 || r >= ROWS) return false;
      const wc = (c + COLS) % COLS;
      return grid[r][wc] !== 1;
    };

    const draw = () => {
      ctx.fillStyle = "#1D193B";
      ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const val = grid[r][c];
          const x = c * TILE;
          const y = r * TILE;
          if (val === 1) {
            ctx.fillStyle = "#7765E3";
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 7);
            ctx.fill();
            ctx.fillStyle = "#5B49C8";
            ctx.beginPath();
            ctx.roundRect(x + 6, y + 6, TILE - 12, TILE - 12, 4);
            ctx.fill();
          } else if (val === 0) {
            ctx.fillStyle = "#45DDE0";
            ctx.beginPath();
            ctx.arc(x + TILE / 2, y + TILE / 2, 3.2, 0, Math.PI * 2);
            ctx.fill();
          } else if (val === 3) {
            ctx.fillStyle = "#FFD84D";
            ctx.beginPath();
            ctx.arc(x + TILE / 2, y + TILE / 2, 7.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw Player
      const px = player.c * TILE + TILE / 2;
      const py = player.r * TILE + TILE / 2;
      const angle = Math.atan2(player.dr, player.dc);
      const open = Math.abs(Math.sin(mouth)) * 0.45 + 0.08;
      ctx.fillStyle = "#FFD84D";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, TILE * 0.42, angle + open, angle + Math.PI * 2 - open);
      ctx.closePath();
      ctx.fill();

      // Draw Ghosts
      ghosts.forEach((g) => {
        const gx = g.c * TILE + TILE / 2;
        const gy = g.r * TILE + TILE / 2;
        ctx.fillStyle = frightTimer > 0 ? (frightTimer < 6 && frightTimer % 2 === 0 ? "#FFFFFF" : "#3B82F6") : g.color;
        ctx.beginPath();
        ctx.arc(gx, gy - 2, TILE * 0.36, Math.PI, 0);
        ctx.lineTo(gx + TILE * 0.36, gy + TILE * 0.34);
        ctx.lineTo(gx - TILE * 0.36, gy + TILE * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(gx - 4.5, gy - 2, 3, 0, Math.PI * 2);
        ctx.arc(gx + 4.5, gy - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1D193B";
        ctx.beginPath();
        ctx.arc(gx - 4.5, gy - 2, 1.5, 0, Math.PI * 2);
        ctx.arc(gx + 4.5, gy - 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Lives dots
      for (let i = 0; i < lives; i++) {
        ctx.fillStyle = "#FFD84D";
        ctx.beginPath();
        ctx.arc(16 + i * 16, 12, 4.5, 0.3, Math.PI * 2 - 0.3);
        ctx.lineTo(16 + i * 16, 12);
        ctx.fill();
      }
    };

    draw();

    const stepMs = difficulty === "hard" ? 180 : difficulty === "medium" ? 215 : 255;
    let tickCount = 0;
    const id = setInterval(() => {
      if (!alive || pausedRef.current) return;
      tickCount++;
      mouth += 0.9;
      if (frightTimer > 0) frightTimer--;

      // Player step
      const nd = nextDirRef.current;
      if (canWalk(player.r + nd.dr, player.c + nd.dc)) {
        player.dr = nd.dr;
        player.dc = nd.dc;
      }
      if (canWalk(player.r + player.dr, player.c + player.dc)) {
        player.r += player.dr;
        player.c = (player.c + player.dc + COLS) % COLS;
      }

      const cell = grid[player.r][player.c];
      if (cell === 0) {
        grid[player.r][player.c] = 2;
        score += 10;
        onScoreChange(score);
        sound("eat");
      } else if (cell === 3) {
        grid[player.r][player.c] = 2;
        score += 50;
        frightTimer = 26;
        onScoreChange(score);
        sound("coin");
      }

      // Move ghosts
      ghosts.forEach((g) => {
        const dirs = [
          { dr: -1, dc: 0 },
          { dr: 1, dc: 0 },
          { dr: 0, dc: -1 },
          { dr: 0, dc: 1 },
        ].filter((d) => canWalk(g.r + d.dr, g.c + d.dc));

        if (dirs.length > 0 && (frightTimer === 0 || tickCount % 2 === 0)) {
          const nonRev = dirs.filter((d) => !(d.dr === -g.dr && d.dc === -g.dc));
          const pool = nonRev.length ? nonRev : dirs;
          let pick = pool[Math.floor(Math.random() * pool.length)];
          if (frightTimer === 0 && Math.random() < (difficulty === "hard" ? 0.65 : 0.4)) {
            pick = pool.sort(
              (a, b) =>
                Math.hypot(g.r + a.dr - player.r, g.c + a.dc - player.c) -
                Math.hypot(g.r + b.dr - player.r, g.c + b.dc - player.c)
            )[0];
          }
          g.dr = pick.dr;
          g.dc = pick.dc;
          g.r += g.dr;
          g.c = (g.c + g.dc + COLS) % COLS;
        }

        // Collision
        if (g.r === player.r && g.c === player.c) {
          if (frightTimer > 0) {
            score += 150;
            onScoreChange(score);
            sound("match");
            g.r = 5;
            g.c = 7;
          } else {
            lives--;
            sound("explode");
            if (lives <= 0) {
              alive = false;
              sound("lose");
              onGameOver(score, { won: false, label: "Caught by a Ghost!" });
              return;
            }
            player = { r: 9, c: 7, dr: 0, dc: 1 };
            nextDirRef.current = { dr: 0, dc: 1 };
          }
        }
      });

      // Check cleared maze
      const dotsLeft = grid.flat().some((v) => v === 0 || v === 3);
      if (!dotsLeft) {
        score += 300;
        onScoreChange(score);
        sound("win");
        grid = RAW_MAP.map((row) => row.split("").map((ch) => parseInt(ch, 10)));
        player = { r: 9, c: 7, dr: 0, dc: 1 };
      }

      draw();
    }, stepMs);

    return () => clearInterval(id);
  }, [difficulty, restartSignal, onScoreChange, onGameOver, sound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowUp" || e.key === "w") steer(-1, 0);
      if (e.key === "ArrowDown" || e.key === "s") steer(1, 0);
      if (e.key === "ArrowLeft" || e.key === "a") steer(0, -1);
      if (e.key === "ArrowRight" || e.key === "d") steer(0, 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steer]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="game-canvas-frame rounded-3xl overflow-hidden border-4 border-[#202033] shadow-2xl">
        <canvas ref={canvasRef} width={COLS * TILE} height={ROWS * TILE} className="w-full max-w-[500px] h-auto block" />
      </div>
      <div className="grid grid-cols-3 gap-2 sm:hidden">
        <span />
        <button type="button" onClick={() => steer(-1, 0)} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] flex items-center justify-center"><ArrowUp className="w-5 h-5" /></button>
        <span />
        <button type="button" onClick={() => steer(0, -1)} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></button>
        <button type="button" onClick={() => steer(1, 0)} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] flex items-center justify-center"><ArrowDown className="w-5 h-5" /></button>
        <button type="button" onClick={() => steer(0, 1)} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] flex items-center justify-center"><ArrowRight className="w-5 h-5" /></button>
      </div>
      <p className="text-xs font-bold text-[#8585A1]">
        Grab golden Power Orbs to turn ghosts blue and chomp them for +150 pts!
      </p>
    </div>
  );
}
