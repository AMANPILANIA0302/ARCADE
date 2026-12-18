"use client";

import React from "react";
import {
  Brain,
  Calculator,
  Crown,
  Flame,
  Gamepad2,
  Zap,
} from "lucide-react";

export function CategoryIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "Calculator":
      return <Calculator className={className} />;
    case "Zap":
      return <Zap className={className} />;
    case "Brain":
      return <Brain className={className} />;
    case "Crown":
      return <Crown className={className} />;
    case "Gamepad2":
      return <Gamepad2 className={className} />;
    case "Flame":
      return <Flame className={className} />;
    default:
      return <Gamepad2 className={className} />;
  }
}
