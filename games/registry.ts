"use client";

import React from "react";
import { GameComponentProps } from "@/lib/types";
import { SudokuGame } from "./puzzles/SudokuGame";
import { CrossMathGame } from "./puzzles/CrossMathGame";
import { KenKenGame } from "./puzzles/KenKenGame";
import { NonogramGame } from "./puzzles/NonogramGame";
import { NumberPathGame } from "./puzzles/NumberPathGame";
import { MathSprintGame } from "./math-arena/MathSprintGame";
import { EquationRaceGame } from "./math-arena/EquationRaceGame";
import { NumberRushGame } from "./math-arena/NumberRushGame";
import { QuickCalculateGame } from "./math-arena/QuickCalculateGame";
import { MemoryMatchGame } from "./memory/MemoryMatchGame";
import { SimonSaysGame } from "./memory/SimonSaysGame";
import { SequenceRecallGame } from "./memory/SequenceRecallGame";
import { NumberMemoryGame } from "./memory/NumberMemoryGame";
import { Game2048 } from "./strategy/Game2048";
import { TicTacToeGame } from "./strategy/TicTacToeGame";
import { ReversiGame } from "./strategy/ReversiGame";
import { CheckersGame } from "./strategy/CheckersGame";
import { SnakeGame } from "./arcade/SnakeGame";
import { BreakoutGame } from "./arcade/BreakoutGame";
import { AsteroidsGame } from "./arcade/AsteroidsGame";
import { MazeChaseGame } from "./arcade/MazeChaseGame";
import { SpaceWarsGame } from "./arcade/SpaceWarsGame";
import { ArcadeRacingGame } from "./racing/ArcadeRacingGame";
import { CarDodgerGame } from "./racing/CarDodgerGame";
import { EndlessRunnerGame } from "./racing/EndlessRunnerGame";
import { ZombieSurvivalGame } from "./racing/ZombieSurvivalGame";

export const GAME_REGISTRY: Record<string, React.ComponentType<GameComponentProps>> = {
  // Maths Puzzles
  sudoku: SudokuGame,
  "cross-math": CrossMathGame,
  kenken: KenKenGame,
  nonogram: NonogramGame,
  "number-path": NumberPathGame,

  // Math Arena
  "math-sprint": MathSprintGame,
  "equation-race": EquationRaceGame,
  "number-rush": NumberRushGame,
  "quick-calculate": QuickCalculateGame,

  // Memory Lab
  "memory-match": MemoryMatchGame,
  "simon-says": SimonSaysGame,
  "sequence-recall": SequenceRecallGame,
  "number-memory": NumberMemoryGame,

  // Strategy Zone
  "2048": Game2048,
  "tic-tac-toe": TicTacToeGame,
  reversi: ReversiGame,
  checkers: CheckersGame,

  // Retro Arcade
  snake: SnakeGame,
  breakout: BreakoutGame,
  asteroids: AsteroidsGame,
  "maze-chase": MazeChaseGame,
  "space-wars": SpaceWarsGame,

  // Action & Racing
  "arcade-racing": ArcadeRacingGame,
  "car-dodger": CarDodgerGame,
  "endless-runner": EndlessRunnerGame,
  "zombie-survival": ZombieSurvivalGame,
};
