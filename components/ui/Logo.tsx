"use client";

import React from "react";

interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function Logo({ size = 40, showWordmark = true, className = "" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src="/logo.png"
        alt="ArcadeHub arcade machine logo"
        style={{ height: size, width: "auto" }}
        className="object-contain shrink-0 drop-shadow-[0_3px_6px_rgba(119,101,227,0.22)]"
      />
      {showWordmark && (
        <span className="font-display font-bold tracking-tight leading-none flex flex-col">
          <span className="text-[1.28rem] sm:text-[1.38rem]">
            <span style={{ color: "var(--text)" }}>Arcade</span>
            <span className="text-[#7765E3]">Hub</span>
          </span>
        </span>
      )}
    </span>
  );
}
