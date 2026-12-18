"use client";

import React from "react";
import { CategorySlug } from "@/lib/types";

export function CategoryIllustration({
  slug,
  className = "w-full h-full",
}: {
  slug: CategorySlug;
  className?: string;
}) {
  switch (slug) {
    case "maths-puzzles":
      return (
        <svg viewBox="0 0 180 120" className={className} fill="none" aria-hidden="true">
          <rect x="20" y="16" width="88" height="88" rx="16" fill="#FFFFFF" stroke="#7765E3" strokeWidth="3.5" />
          <line x1="49" y1="16" x2="49" y2="104" stroke="#E4DFFF" strokeWidth="2.5" />
          <line x1="79" y1="16" x2="79" y2="104" stroke="#E4DFFF" strokeWidth="2.5" />
          <line x1="20" y1="45" x2="108" y2="45" stroke="#E4DFFF" strokeWidth="2.5" />
          <line x1="20" y1="75" x2="108" y2="75" stroke="#E4DFFF" strokeWidth="2.5" />
          <rect x="22" y="18" width="25" height="25" rx="6" fill="#EFEBFF" />
          <rect x="81" y="47" width="25" height="26" rx="6" fill="#45DDE0" fillOpacity="0.28" />
          <text x="34.5" y="36" textAnchor="middle" fill="#7765E3" fontWeight="800" fontSize="16">4</text>
          <text x="64" y="66" textAnchor="middle" fill="#202033" fontWeight="800" fontSize="16">7</text>
          <text x="93" y="36" textAnchor="middle" fill="#E65BD5" fontWeight="800" fontSize="16">9</text>
          <text x="34.5" y="94" textAnchor="middle" fill="#202033" fontWeight="800" fontSize="16">2</text>
          <text x="93.5" y="66" textAnchor="middle" fill="#0F9DA1" fontWeight="800" fontSize="16">5</text>
          <circle cx="136" cy="44" r="22" fill="#FFD84D" stroke="#202033" strokeWidth="2.5" />
          <path d="M128 44H144M136 36V52" stroke="#202033" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="122" y="76" width="38" height="24" rx="10" fill="#7765E3" />
          <text x="141" y="93" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="14">= 9</text>
        </svg>
      );
    case "math-arena":
      return (
        <svg viewBox="0 0 180 120" className={className} fill="none" aria-hidden="true">
          <circle cx="92" cy="60" r="44" fill="#FFFFFF" stroke="#E65BD5" strokeWidth="3" strokeDasharray="8 6" />
          <path d="M98 16L62 66H90L82 104L118 54H90L98 16Z" fill="#FFD84D" stroke="#202033" strokeWidth="3" strokeLinejoin="round" />
          <rect x="18" y="28" width="38" height="26" rx="9" fill="#E65BD5" />
          <text x="37" y="46" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="13">×5</text>
          <rect x="122" y="66" width="42" height="26" rx="9" fill="#7765E3" />
          <text x="143" y="84" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="13">60s</text>
          <circle cx="138" cy="30" r="8" fill="#45DDE0" stroke="#202033" strokeWidth="2" />
          <circle cx="32" cy="84" r="6" fill="#FFD84D" stroke="#202033" strokeWidth="2" />
        </svg>
      );
    case "memory-lab":
      return (
        <svg viewBox="0 0 180 120" className={className} fill="none" aria-hidden="true">
          <rect x="26" y="22" width="52" height="68" rx="12" transform="rotate(-10 26 22)" fill="#7765E3" stroke="#202033" strokeWidth="2.5" />
          <rect x="64" y="20" width="54" height="72" rx="12" fill="#FFFFFF" stroke="#16B5B9" strokeWidth="3.5" />
          <path d="M91 39L96 50L108 51.5L99 59.5L101.5 71L91 65L80.5 71L83 59.5L74 51.5L86 50L91 39Z" fill="#FFD84D" stroke="#202033" strokeWidth="2" strokeLinejoin="round" />
          <rect x="108" y="26" width="48" height="64" rx="12" transform="rotate(10 108 26)" fill="#45DDE0" stroke="#202033" strokeWidth="2.5" />
          <circle cx="129" cy="60" r="10" fill="#FFFFFF" fillOpacity="0.9" />
          <circle cx="129" cy="60" r="5" fill="#E65BD5" />
          <circle cx="30" cy="96" r="6" fill="#E65BD5" />
          <circle cx="156" cy="22" r="5" fill="#FFD84D" />
        </svg>
      );
    case "strategy-zone":
      return (
        <svg viewBox="0 0 180 120" className={className} fill="none" aria-hidden="true">
          <rect x="28" y="24" width="124" height="74" rx="16" fill="#FFFFFF" stroke="#21A179" strokeWidth="3.5" />
          <rect x="38" y="34" width="26" height="26" rx="4" fill="#E7F7F1" />
          <rect x="64" y="34" width="26" height="26" rx="4" fill="#21A179" />
          <rect x="90" y="34" width="26" height="26" rx="4" fill="#E7F7F1" />
          <rect x="116" y="34" width="26" height="26" rx="4" fill="#21A179" />
          <rect x="38" y="60" width="26" height="26" rx="4" fill="#21A179" />
          <rect x="64" y="60" width="26" height="26" rx="4" fill="#E7F7F1" />
          <rect x="90" y="60" width="26" height="26" rx="4" fill="#21A179" />
          <rect x="116" y="60" width="26" height="26" rx="4" fill="#E7F7F1" />
          <circle cx="51" cy="73" r="9.5" fill="#202033" />
          <circle cx="103" cy="47" r="9.5" fill="#FFD84D" stroke="#202033" strokeWidth="2" />
          <path d="M67 28L74 16L82 24L90 12L98 24L106 16L113 28H67Z" fill="#FFD84D" stroke="#202033" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "retro-arcade":
      return (
        <svg viewBox="0 0 180 120" className={className} fill="none" aria-hidden="true">
          <rect x="26" y="20" width="128" height="80" rx="20" fill="#202033" stroke="#7765E3" strokeWidth="4" />
          <rect x="38" y="32" width="104" height="56" rx="10" fill="#2F2C52" />
          {/* Ghost */}
          <path d="M56 66V54C56 47.4 61.4 42 68 42C74.6 42 80 47.4 80 54V66L75 62L71 66L68 62L65 66L61 62L56 66Z" fill="#E65BD5" />
          <circle cx="64" cy="52" r="2.8" fill="#FFFFFF" />
          <circle cx="72" cy="52" r="2.8" fill="#FFFFFF" />
          {/* Dots */}
          <circle cx="92" cy="56" r="3" fill="#45DDE0" />
          <circle cx="104" cy="56" r="3" fill="#45DDE0" />
          {/* Pac-like chomper */}
          <path d="M122 56L134 48A14 14 0 1 0 134 64L122 56Z" fill="#FFD84D" />
          <circle cx="122" cy="49" r="2" fill="#202033" />
          {/* Little floating pixel stars */}
          <rect x="14" y="32" width="8" height="8" rx="2" fill="#45DDE0" />
          <rect x="160" y="76" width="8" height="8" rx="2" fill="#E65BD5" />
        </svg>
      );
    case "action-racing":
      return (
        <svg viewBox="0 0 180 120" className={className} fill="none" aria-hidden="true">
          <path d="M40 104L68 18H112L140 104H40Z" fill="#3B3B55" stroke="#202033" strokeWidth="3" strokeLinejoin="round" />
          <line x1="90" y1="24" x2="90" y2="38" stroke="#FFD84D" strokeWidth="4" strokeLinecap="round" />
          <line x1="90" y1="50" x2="90" y2="66" stroke="#FFD84D" strokeWidth="4" strokeLinecap="round" />
          <line x1="90" y1="78" x2="90" y2="96" stroke="#FFD84D" strokeWidth="4" strokeLinecap="round" />
          {/* Turbo stripes */}
          <rect x="22" y="42" width="32" height="6" rx="3" fill="#45DDE0" />
          <rect x="14" y="56" width="26" height="6" rx="3" fill="#E65BD5" />
          <rect x="128" y="36" width="34" height="6" rx="3" fill="#FFD84D" />
          <rect x="136" y="50" width="28" height="6" rx="3" fill="#45DDE0" />
          {/* Car */}
          <rect x="70" y="56" width="40" height="44" rx="11" fill="#FF5E7E" stroke="#202033" strokeWidth="3" />
          <rect x="76" y="64" width="28" height="14" rx="5" fill="#45DDE0" stroke="#202033" strokeWidth="2" />
          <rect x="65" y="64" width="6" height="12" rx="2" fill="#202033" />
          <rect x="109" y="64" width="6" height="12" rx="2" fill="#202033" />
          <rect x="65" y="84" width="6" height="12" rx="2" fill="#202033" />
          <rect x="109" y="84" width="6" height="12" rx="2" fill="#202033" />
          <rect x="76" y="96" width="8" height="6" rx="2" fill="#FFD84D" />
          <rect x="96" y="96" width="8" height="6" rx="2" fill="#FFD84D" />
        </svg>
      );
  }
}
