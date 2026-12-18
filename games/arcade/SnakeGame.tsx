"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { GameComponentProps } from "@/lib/types";

const GRID = 20;
const CELL = 22;
const SIZE = GRID * CELL;

type Dir = { x: number; y: number };

export function SnakeGame({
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
  const dirRef = useRef<Dir>({ x: 1, y: 0 });
  const nextDirRef = useRef<Dir>({ x: 1, y: 0 });
  const [ended, setEnded] = useState(false);

  const changeDir = useCallback((d: Dir) => {
    const cur = dirRef.current;
    if (d.x === -cur.x && d.y === -cur.y) return;
    nextDirRef.current = d;
  }, []);

  useEffect(() => {
    setEnded(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let snake: Dir[] = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };

    const randomCell = (): Dir => {
      let cell = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
      while (snake.some((s) => s.x === cell.x && s.y === cell.y)) {
        cell = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
      }
      return cell;
    };

    let apple = randomCell();
    let golden: Dir | null = null;
    let goldenTicks = 0;
    let score = 0;
    let alive = true;
    onScoreChange(0);

    const tickMs = difficulty === "hard" ? 85 : difficulty === "medium" ? 115 : 150;

    const draw = () => {
      // Checkerboard pixel floor
      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#242142" : "#2A264C";
          ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
        }
      }

      // Apple
      ctx.fillStyle = "#FF5E7E";
      ctx.beginPath();
      ctx.arc(apple.x * CELL + CELL / 2, apple.y * CELL + CELL / 2, CELL * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#34D399";
      ctx.fillRect(apple.x * CELL + CELL / 2 - 1.5, apple.y * CELL + 2, 3, 5);

      // Golden bonus fruit
      if (golden) {
        ctx.fillStyle = "#FFD84D";
        ctx.beginPath();
        ctx.arc(golden.x * CELL + CELL / 2, golden.y * CELL + CELL / 2, CELL * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      // Snake body
      snake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? "#45DDE0" : idx % 2 === 0 ? "#7765E3" : "#6451D2";
        const pad = idx === 0 ? 1 : 2;
        ctx.beginPath();
        ctx.roundRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, 6);
        ctx.fill();

        if (idx === 0) {
          ctx.fillStyle = "#202033";
          const ex = seg.x * CELL + CELL / 2 + dirRef.current.x * 4;
          const ey = seg.y * CELL + CELL / 2 + dirRef.current.y * 4;
          ctx.beginPath();
          ctx.arc(ex - dirRef.current.y * 4, ey + dirRef.current.x * 4, 2.2, 0, Math.PI * 2);
          ctx.arc(ex + dirRef.current.y * 4, ey - dirRef.current.x * 4, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };

    draw();

    const step = () => {
      if (!alive || pausedRef.current) return;
      dirRef.current = nextDirRef.current;
      const head = {
        x: snake[0].x + dirRef.current.x,
        y: snake[0].y + dirRef.current.y,
      };

      // Easy wraps walls; Medium/Hard crash into walls
      if (difficulty === "easy") {
        head.x = (head.x + GRID) % GRID;
        head.y = (head.y + GRID) % GRID;
      } else if (head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID) {
        alive = false;
        setEnded(true);
        sound("lose");
        onGameOver(score, { won: false, label: "Hit the wall!" });
        return;
      }

      if (snake.some((s) => s.x === head.x && s.y === head.y)) {
        alive = false;
        setEnded(true);
        sound("lose");
        onGameOver(score, { won: false, label: "Bit your own tail!" });
        return;
      }

      snake.unshift(head);

      if (head.x === apple.x && head.y === apple.y) {
        score += 10;
        onScoreChange(score);
        sound("eat");
        apple = randomCell();
        if (!golden && Math.random() < 0.25) {
          golden = randomCell();
          goldenTicks = 35;
        }
      } else if (golden && head.x === golden.x && head.y === golden.y) {
        score += 30;
        onScoreChange(score);
        sound("coin");
        golden = null;
      } else {
        snake.pop();
      }

      if (golden) {
        goldenTicks--;
        if (goldenTicks <= 0) golden = null;
      }

      draw();
    };

    const id = setInterval(step, tickMs);
    return () => clearInterval(id);
  }, [difficulty, restartSignal, onScoreChange, onGameOver, sound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") changeDir({ x: 0, y: -1 });
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") changeDir({ x: 0, y: 1 });
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") changeDir({ x: -1, y: 0 });
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") changeDir({ x: 1, y: 0 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [changeDir]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="game-canvas-frame rounded-3xl overflow-hidden border-4 border-[#202033] shadow-2xl bg-[#202033]">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className="w-full max-w-[440px] h-auto block"
        />
      </div>

      {/* Touch D-pad */}
      <div className="grid grid-cols-3 gap-2 sm:hidden">
        <span />
        <button type="button" onClick={() => changeDir({ x: 0, y: -1 })} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] flex items-center justify-center"><ArrowUp className="w-5 h-5" /></button>
        <span />
        <button type="button" onClick={() => changeDir({ x: -1, y: 0 })} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></button>
        <button type="button" onClick={() => changeDir({ x: 0, y: 1 })} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] flex items-center justify-center"><ArrowDown className="w-5 h-5" /></button>
        <button type="button" onClick={() => changeDir({ x: 1, y: 0 })} className="w-12 h-12 rounded-xl bg-white border-2 border-[#202033] flex items-center justify-center"><ArrowRight className="w-5 h-5" /></button>
      </div>

      <p className="text-xs font-bold text-[#8585A1]">
        {ended ? "Game over! Hit Restart to chase a higher score." : difficulty === "easy" ? "Easy wraps around walls · Gold orbs = +30 pts" : "Arrow / WASD to steer · Gold orbs = +30 pts"}
      </p>
    </div>
  );
}
