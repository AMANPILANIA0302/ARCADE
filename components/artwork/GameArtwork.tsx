"use client";

import React from "react";

interface GameArtworkProps {
  slug: string;
  accent?: string;
  secondary?: string;
  bgTint?: string;
  className?: string;
}

export function GameArtwork({
  slug,
  accent = "#7765E3",
  secondary = "#45DDE0",
  bgTint = "#F1EEFF",
  className = "w-full h-full",
}: GameArtworkProps) {
  return (
    <svg
      viewBox="0 0 320 200"
      className={className}
      fill="none"
      role="img"
      aria-label={`${slug} illustration`}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="320" height="200" fill={bgTint} />
      {/* Subtle decorative rings */}
      <circle cx="28" cy="24" r="46" fill={accent} fillOpacity="0.11" />
      <circle cx="295" cy="182" r="64" fill={secondary} fillOpacity="0.18" />
      {renderScene(slug, accent, secondary)}
    </svg>
  );
}

function renderScene(slug: string, accent: string, secondary: string) {
  switch (slug) {
    case "sudoku":
      return (
        <>
          <rect x="88" y="24" width="144" height="144" rx="18" fill="#FFFFFF" stroke="#202033" strokeWidth="4" />
          <line x1="136" y1="24" x2="136" y2="168" stroke="#7765E3" strokeWidth="3.5" />
          <line x1="184" y1="24" x2="184" y2="168" stroke="#7765E3" strokeWidth="3.5" />
          <line x1="88" y1="72" x2="232" y2="72" stroke="#7765E3" strokeWidth="3.5" />
          <line x1="88" y1="120" x2="232" y2="120" stroke="#7765E3" strokeWidth="3.5" />
          <rect x="139" y="75" width="42" height="42" rx="8" fill="#EFEBFF" />
          <rect x="91" y="27" width="42" height="42" rx="8" fill="#45DDE0" fillOpacity="0.3" />
          <text x="112" y="56" textAnchor="middle" fill="#202033" fontSize="26" fontWeight="800">5</text>
          <text x="160" y="56" textAnchor="middle" fill="#7765E3" fontSize="26" fontWeight="800">3</text>
          <text x="208" y="56" textAnchor="middle" fill="#202033" fontSize="26" fontWeight="800">9</text>
          <text x="112" y="104" textAnchor="middle" fill="#7765E3" fontSize="26" fontWeight="800">6</text>
          <text x="160" y="104" textAnchor="middle" fill="#E65BD5" fontSize="26" fontWeight="800">7</text>
          <text x="208" y="152" textAnchor="middle" fill="#202033" fontSize="26" fontWeight="800">8</text>
          <text x="112" y="152" textAnchor="middle" fill="#202033" fontSize="26" fontWeight="800">1</text>
          <circle cx="262" cy="54" r="18" fill="#FFD84D" stroke="#202033" strokeWidth="3" />
          <text x="262" y="61" textAnchor="middle" fill="#202033" fontSize="18" fontWeight="900">9</text>
        </>
      );
    case "cross-math":
      return (
        <>
          <rect x="46" y="42" width="48" height="48" rx="12" fill="#7765E3" stroke="#202033" strokeWidth="3" />
          <text x="70" y="75" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="800">8</text>
          <text x="112" y="75" textAnchor="middle" fill="#202033" fontSize="28" fontWeight="900">+</text>
          <rect x="130" y="42" width="48" height="48" rx="12" fill="#FFD84D" stroke="#202033" strokeWidth="3" />
          <text x="154" y="75" textAnchor="middle" fill="#202033" fontSize="24" fontWeight="800">?</text>
          <text x="196" y="75" textAnchor="middle" fill="#202033" fontSize="28" fontWeight="900">=</text>
          <rect x="214" y="42" width="58" height="48" rx="12" fill="#FFFFFF" stroke="#21A179" strokeWidth="3.5" />
          <text x="243" y="75" textAnchor="middle" fill="#21A179" fontSize="24" fontWeight="800">14</text>
          <text x="154" y="114" textAnchor="middle" fill="#202033" fontSize="24" fontWeight="900">−</text>
          <rect x="130" y="124" width="48" height="48" rx="12" fill="#45DDE0" stroke="#202033" strokeWidth="3" />
          <text x="154" y="157" textAnchor="middle" fill="#202033" fontSize="24" fontWeight="800">2</text>
          <rect x="214" y="124" width="58" height="48" rx="12" fill="#E65BD5" stroke="#202033" strokeWidth="3" />
          <text x="243" y="157" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="800">4</text>
        </>
      );
    case "kenken":
      return (
        <>
          <rect x="82" y="26" width="156" height="148" rx="18" fill="#FFFFFF" stroke="#202033" strokeWidth="4" />
          <rect x="86" y="30" width="74" height="70" rx="10" fill="#FDEAF9" stroke="#E65BD5" strokeWidth="3.5" />
          <text x="95" y="49" fill="#E65BD5" fontSize="14" fontWeight="900">6×</text>
          <text x="108" y="84" fill="#202033" fontSize="24" fontWeight="800">2</text>
          <text x="142" y="84" fill="#202033" fontSize="24" fontWeight="800">3</text>
          <rect x="164" y="30" width="70" height="140" rx="10" fill="#E4FAFA" stroke="#16B5B9" strokeWidth="3.5" />
          <text x="174" y="49" fill="#0F9DA1" fontSize="14" fontWeight="900">9+</text>
          <text x="199" y="114" textAnchor="middle" fill="#202033" fontSize="26" fontWeight="800">4</text>
          <rect x="86" y="104" width="74" height="66" rx="10" fill="#FFF6DB" stroke="#F59E0B" strokeWidth="3.5" />
          <text x="95" y="123" fill="#B45309" fontSize="14" fontWeight="900">1−</text>
          <text x="123" y="156" textAnchor="middle" fill="#202033" fontSize="26" fontWeight="800">1</text>
        </>
      );
    case "nonogram":
      return (
        <>
          <rect x="86" y="28" width="148" height="148" rx="16" fill="#FFFFFF" stroke="#202033" strokeWidth="4" />
          {/* Cute pixel heart revealed inside grid */}
          {[
            [1, 0], [3, 0],
            [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],
            [0, 2], [1, 2], [2, 2], [3, 2], [4, 2],
            [1, 3], [2, 3], [3, 3],
            [2, 4],
          ].map(([c, r], i) => (
            <rect
              key={i}
              x={98 + c * 25}
              y={40 + r * 25}
              width="21"
              height="21"
              rx="4"
              fill={r < 2 ? "#E65BD5" : "#7765E3"}
            />
          ))}
          <text x="64" y="57" textAnchor="middle" fill="#5A67E8" fontSize="14" fontWeight="800">1 1</text>
          <text x="64" y="82" textAnchor="middle" fill="#5A67E8" fontSize="14" fontWeight="800">5</text>
          <text x="64" y="107" textAnchor="middle" fill="#5A67E8" fontSize="14" fontWeight="800">5</text>
          <text x="64" y="132" textAnchor="middle" fill="#5A67E8" fontSize="14" fontWeight="800">3</text>
          <text x="64" y="157" textAnchor="middle" fill="#5A67E8" fontSize="14" fontWeight="800">1</text>
        </>
      );
    case "number-path":
      return (
        <>
          <rect x="76" y="24" width="168" height="152" rx="20" fill="#FFFFFF" stroke="#202033" strokeWidth="3.5" />
          <path
            d="M110 144V58H160V144H210V58"
            stroke="#7765E3"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="110" cy="144" r="18" fill="#FFD84D" stroke="#202033" strokeWidth="3" />
          <text x="110" y="151" textAnchor="middle" fill="#202033" fontSize="18" fontWeight="900">1</text>
          <circle cx="160" cy="100" r="16" fill="#45DDE0" stroke="#202033" strokeWidth="3" />
          <text x="160" y="107" textAnchor="middle" fill="#202033" fontSize="16" fontWeight="900">2</text>
          <circle cx="210" cy="58" r="18" fill="#21A179" stroke="#202033" strokeWidth="3" />
          <text x="210" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">3</text>
        </>
      );
    case "math-sprint":
      return (
        <>
          <circle cx="160" cy="100" r="70" fill="#FFFFFF" stroke="#E65BD5" strokeWidth="5" strokeDasharray="10 8" />
          <path d="M172 28L124 106H160L148 172L196 94H160L172 28Z" fill="#FFD84D" stroke="#202033" strokeWidth="4" strokeLinejoin="round" />
          <rect x="34" y="42" width="66" height="40" rx="12" fill="#7765E3" stroke="#202033" strokeWidth="3" />
          <text x="67" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">12×4</text>
          <rect x="220" y="116" width="66" height="40" rx="12" fill="#E65BD5" stroke="#202033" strokeWidth="3" />
          <text x="253" y="143" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">×5</text>
          <rect x="216" y="42" width="54" height="34" rx="10" fill="#45DDE0" stroke="#202033" strokeWidth="2.5" />
          <text x="243" y="65" textAnchor="middle" fill="#202033" fontSize="16" fontWeight="900">60s</text>
        </>
      );
    case "equation-race":
      return (
        <>
          <rect x="24" y="56" width="272" height="42" rx="12" fill="#3B3B55" stroke="#202033" strokeWidth="3" />
          <rect x="24" y="112" width="272" height="42" rx="12" fill="#3B3B55" stroke="#202033" strokeWidth="3" />
          <rect x="266" y="48" width="16" height="114" fill="#FFFFFF" />
          <rect x="266" y="48" width="8" height="16" fill="#202033" />
          <rect x="274" y="64" width="8" height="16" fill="#202033" />
          <rect x="266" y="80" width="8" height="16" fill="#202033" />
          <rect x="274" y="96" width="8" height="16" fill="#202033" />
          <rect x="266" y="112" width="8" height="16" fill="#202033" />
          <rect x="274" y="128" width="8" height="16" fill="#202033" />
          {/* Player Car */}
          <rect x="148" y="62" width="70" height="30" rx="10" fill="#FF5E7E" stroke="#202033" strokeWidth="3" />
          <rect x="176" y="67" width="22" height="20" rx="5" fill="#45DDE0" />
          <path d="M126 77H144" stroke="#FFD84D" strokeWidth="6" strokeLinecap="round" />
          {/* Bot Car */}
          <rect x="92" y="118" width="66" height="30" rx="10" fill="#7765E3" stroke="#202033" strokeWidth="3" />
          <rect x="118" y="123" width="20" height="20" rx="5" fill="#FFD84D" />
          <rect x="38" y="20" width="86" height="28" rx="9" fill="#FFD84D" stroke="#202033" strokeWidth="2.5" />
          <text x="81" y="40" textAnchor="middle" fill="#202033" fontSize="14" fontWeight="900">9 + 7 = ?</text>
        </>
      );
    case "number-rush":
      return (
        <>
          <rect x="108" y="18" width="104" height="36" rx="14" fill="#202033" />
          <text x="160" y="42" textAnchor="middle" fill="#FFD84D" fontSize="18" fontWeight="900">SUM = 12</text>
          {[
            [72, 102, "7", "#FF8A3D"],
            [140, 128, "5", "#E65BD5"],
            [210, 92, "8", "#45DDE0"],
            [252, 146, "4", "#7765E3"],
            [92, 158, "3", "#FFD84D"],
          ].map(([cx, cy, label, color], i) => (
            <g key={i}>
              <circle cx={cx as number} cy={cy as number} r="25" fill={color as string} stroke="#202033" strokeWidth="3" />
              <text x={cx as number} y={(cy as number) + 8} textAnchor="middle" fill={color === "#FFD84D" || color === "#45DDE0" ? "#202033" : "#FFFFFF"} fontSize="22" fontWeight="900">
                {label}
              </text>
            </g>
          ))}
        </>
      );
    case "quick-calculate":
      return (
        <>
          <rect x="110" y="20" width="100" height="40" rx="14" fill="#C84AD8" stroke="#202033" strokeWidth="3" />
          <text x="160" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">Goal: 24</text>
          {[
            [42, "6", "#FFFFFF"],
            [106, "×", "#FFD84D"],
            [164, "4", "#FFFFFF"],
            [228, "=", "#45DDE0"],
          ].map(([x, label, bg], i) => (
            <g key={i}>
              <rect x={x as number} y="88" width="52" height="64" rx="14" fill={bg as string} stroke="#202033" strokeWidth="3.5" />
              <text x={(x as number) + 26} y="129" textAnchor="middle" fill="#202033" fontSize="26" fontWeight="900">
                {label}
              </text>
            </g>
          ))}
        </>
      );
    case "memory-match":
      return (
        <>
          <g transform="rotate(-12 100 100)">
            <rect x="58" y="42" width="76" height="106" rx="16" fill="#7765E3" stroke="#202033" strokeWidth="3.5" />
            <circle cx="96" cy="95" r="18" fill="#FFFFFF" fillOpacity="0.25" />
            <text x="96" y="104" textAnchor="middle" fill="#FFFFFF" fontSize="28" fontWeight="900">?</text>
          </g>
          <g transform="rotate(4 160 100)">
            <rect x="122" y="34" width="78" height="112" rx="16" fill="#FFFFFF" stroke="#16B5B9" strokeWidth="4" />
            <path d="M161 62L169 78L187 80.5L174 93L177 110L161 101.5L145 110L148 93L135 80.5L153 78L161 62Z" fill="#FFD84D" stroke="#202033" strokeWidth="3" strokeLinejoin="round" />
          </g>
          <g transform="rotate(14 232 104)">
            <rect x="188" y="44" width="76" height="106" rx="16" fill="#45DDE0" stroke="#202033" strokeWidth="3.5" />
            <circle cx="226" cy="97" r="16" fill="#E65BD5" stroke="#202033" strokeWidth="2.5" />
          </g>
        </>
      );
    case "simon-says":
      return (
        <>
          <circle cx="160" cy="100" r="72" fill="#202033" />
          <path d="M156 96V38A58 58 0 0 0 98 96H156Z" fill="#45DDE0" />
          <path d="M164 96H222A58 58 0 0 0 164 38V96Z" fill="#E65BD5" />
          <path d="M156 104H98A58 58 0 0 0 156 162V104Z" fill="#FFD84D" />
          <path d="M164 104V162A58 58 0 0 0 222 104H164Z" fill="#7765E3" />
          <circle cx="160" cy="100" r="24" fill="#FFFFFF" stroke="#202033" strokeWidth="4" />
          <circle cx="160" cy="100" r="9" fill="#202033" />
        </>
      );
    case "sequence-recall":
      return (
        <>
          <rect x="86" y="26" width="148" height="148" rx="20" fill="#FFFFFF" stroke="#202033" strokeWidth="3.5" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const lit =
                (r === 0 && c === 1) ||
                (r === 1 && c === 2) ||
                (r === 2 && c === 0) ||
                (r === 2 && c === 2) ||
                (r === 3 && c === 3);
              return (
                <rect
                  key={`${r}-${c}`}
                  x={98 + c * 32}
                  y={38 + r * 32}
                  width="26"
                  height="26"
                  rx="7"
                  fill={lit ? "#24B6D6" : "#EEF6FA"}
                  stroke={lit ? "#202033" : "#D4E8F2"}
                  strokeWidth={lit ? "2.5" : "1.5"}
                />
              );
            })
          )}
        </>
      );
    case "number-memory":
      return (
        <>
          <rect x="44" y="54" width="232" height="84" rx="22" fill="#202033" stroke="#0FA4AF" strokeWidth="5" />
          <text x="160" y="109" textAnchor="middle" fill="#45DDE0" fontSize="38" fontWeight="900" letterSpacing="6">
            48295
          </text>
          <rect x="64" y="152" width="192" height="12" rx="6" fill="#D5F1F3" />
          <rect x="64" y="152" width="126" height="12" rx="6" fill="#0FA4AF" />
        </>
      );
    case "2048":
      return (
        <>
          <rect x="78" y="20" width="164" height="160" rx="18" fill="#BBADA0" stroke="#202033" strokeWidth="3.5" />
          {[
            [90, 32, "256", "#EDCC61", "#202033"],
            [164, 32, "512", "#EDC850", "#202033"],
            [90, 106, "1024", "#21A179", "#FFFFFF"],
            [164, 106, "2048", "#FFD84D", "#202033"],
          ].map(([x, y, txt, bg, fg], i) => (
            <g key={i}>
              <rect x={x as number} y={y as number} width="66" height="64" rx="12" fill={bg as string} stroke="#202033" strokeWidth="2.5" />
              <text x={(x as number) + 33} y={(y as number) + 41} textAnchor="middle" fill={fg as string} fontSize="20" fontWeight="900">
                {txt}
              </text>
            </g>
          ))}
        </>
      );
    case "tic-tac-toe":
      return (
        <>
          <rect x="84" y="24" width="152" height="152" rx="22" fill="#FFFFFF" stroke="#202033" strokeWidth="3.5" />
          <line x1="135" y1="36" x2="135" y2="164" stroke="#CBE8DD" strokeWidth="5" strokeLinecap="round" />
          <line x1="185" y1="36" x2="185" y2="164" stroke="#CBE8DD" strokeWidth="5" strokeLinecap="round" />
          <line x1="96" y1="75" x2="224" y2="75" stroke="#CBE8DD" strokeWidth="5" strokeLinecap="round" />
          <line x1="96" y1="125" x2="224" y2="125" stroke="#CBE8DD" strokeWidth="5" strokeLinecap="round" />
          {/* X marks */}
          <path d="M100 44L122 66M122 44L100 66" stroke="#7765E3" strokeWidth="6" strokeLinecap="round" />
          <path d="M149 89L171 111M171 89L149 111" stroke="#7765E3" strokeWidth="6" strokeLinecap="round" />
          <path d="M198 136L220 158M220 136L198 158" stroke="#7765E3" strokeWidth="6" strokeLinecap="round" />
          {/* O marks */}
          <circle cx="209" cy="55" r="12" stroke="#E65BD5" strokeWidth="6" />
          <circle cx="111" cy="147" r="12" stroke="#E65BD5" strokeWidth="6" />
          <line x1="100" y1="44" x2="220" y2="158" stroke="#FFD84D" strokeWidth="6" strokeLinecap="round" strokeOpacity="0.85" />
        </>
      );
    case "reversi":
      return (
        <>
          <rect x="78" y="24" width="164" height="152" rx="20" fill="#1D8A6B" stroke="#202033" strokeWidth="4" />
          <line x1="119" y1="24" x2="119" y2="176" stroke="#156E55" strokeWidth="2.5" />
          <line x1="160" y1="24" x2="160" y2="176" stroke="#156E55" strokeWidth="2.5" />
          <line x1="201" y1="24" x2="201" y2="176" stroke="#156E55" strokeWidth="2.5" />
          <line x1="78" y1="62" x2="242" y2="62" stroke="#156E55" strokeWidth="2.5" />
          <line x1="78" y1="100" x2="242" y2="100" stroke="#156E55" strokeWidth="2.5" />
          <line x1="78" y1="138" x2="242" y2="138" stroke="#156E55" strokeWidth="2.5" />
          <circle cx="139" cy="81" r="15" fill="#202033" />
          <circle cx="180" cy="81" r="15" fill="#FFFFFF" stroke="#202033" strokeWidth="2" />
          <circle cx="139" cy="119" r="15" fill="#FFFFFF" stroke="#202033" strokeWidth="2" />
          <circle cx="180" cy="119" r="15" fill="#202033" />
          <circle cx="180" cy="43" r="6" fill="#FFD84D" fillOpacity="0.9" />
          <circle cx="98" cy="119" r="6" fill="#FFD84D" fillOpacity="0.9" />
        </>
      );
    case "checkers":
      return (
        <>
          <rect x="78" y="24" width="164" height="152" rx="18" fill="#FFFFFF" stroke="#202033" strokeWidth="4" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={82 + c * 39}
                y={28 + r * 36}
                width="39"
                height="36"
                fill={(r + c) % 2 === 1 ? "#289672" : "#F3F8F6"}
              />
            ))
          )}
          <circle cx="140" cy="46" r="13" fill="#202033" />
          <circle cx="218" cy="46" r="13" fill="#202033" />
          <circle cx="101" cy="154" r="13" fill="#FF5E7E" stroke="#202033" strokeWidth="2.5" />
          <circle cx="179" cy="118" r="13" fill="#FF5E7E" stroke="#FFD84D" strokeWidth="3.5" />
          <text x="179" y="123" textAnchor="middle" fill="#FFD84D" fontSize="13" fontWeight="900">♛</text>
        </>
      );
    case "snake":
      return (
        <>
          <rect x="34" y="22" width="252" height="156" rx="22" fill="#202033" stroke="#7765E3" strokeWidth="4" />
          <path
            d="M72 132H154V82H214"
            stroke="#45DDE0"
            strokeWidth="26"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="214" cy="82" r="14" fill="#45DDE0" />
          <circle cx="219" cy="77" r="3" fill="#202033" />
          <circle cx="219" cy="87" r="3" fill="#202033" />
          {/* Apple */}
          <circle cx="246" cy="134" r="13" fill="#FF5E7E" />
          <rect x="244" y="116" width="4" height="8" rx="2" fill="#21A179" />
          {/* Golden bonus star */}
          <circle cx="88" cy="64" r="11" fill="#FFD84D" />
        </>
      );
    case "breakout":
      return (
        <>
          <rect x="34" y="22" width="252" height="156" rx="22" fill="#202033" stroke="#5D4BD1" strokeWidth="4" />
          {["#E65BD5", "#FFD84D", "#45DDE0"].map((color, r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={52 + c * 44}
                y={40 + r * 20}
                width="38"
                height="14"
                rx="4"
                fill={color}
                opacity={r === 1 && c === 2 ? 0 : 1}
              />
            ))
          )}
          <circle cx="164" cy="116" r="10" fill="#FFFFFF" />
          <rect x="122" y="150" width="84" height="12" rx="6" fill="#7765E3" stroke="#45DDE0" strokeWidth="2.5" />
        </>
      );
    case "asteroids":
      return (
        <>
          <rect x="34" y="22" width="252" height="156" rx="22" fill="#1D1B38" stroke="#4E3EC2" strokeWidth="4" />
          {/* Asteroids */}
          <polygon points="82,54 106,44 124,62 114,88 86,86 70,68" fill="#3B3568" stroke="#45DDE0" strokeWidth="3" />
          <polygon points="212,110 242,102 256,128 240,152 208,148 198,124" fill="#3B3568" stroke="#E65BD5" strokeWidth="3" />
          <polygon points="218,52 238,44 248,62 232,74 214,66" fill="#3B3568" stroke="#FFD84D" strokeWidth="2.5" />
          {/* Ship */}
          <polygon points="154,104 134,140 154,132 174,140" fill="#FFFFFF" stroke="#45DDE0" strokeWidth="3" strokeLinejoin="round" />
          <line x1="154" y1="88" x2="154" y2="62" stroke="#FFD84D" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "maze-chase":
      return (
        <>
          <rect x="30" y="20" width="260" height="160" rx="22" fill="#1F1C3D" stroke="#7765E3" strokeWidth="4" />
          <rect x="52" y="42" width="216" height="20" rx="10" fill="none" stroke="#7765E3" strokeWidth="4" />
          <rect x="52" y="138" width="216" height="20" rx="10" fill="none" stroke="#7765E3" strokeWidth="4" />
          {/* Chomper */}
          <path d="M108 100L132 84A28 28 0 1 0 132 116L108 100Z" fill="#FFD84D" />
          <circle cx="102" cy="84" r="4" fill="#1F1C3D" />
          {/* Dots */}
          <circle cx="148" cy="100" r="5" fill="#45DDE0" />
          <circle cx="174" cy="100" r="5" fill="#45DDE0" />
          {/* Ghost */}
          <path d="M204 122V94C204 80 215 70 228 70C241 70 252 80 252 94V122L242 114L235 122L228 114L221 122L214 114L204 122Z" fill="#E65BD5" />
          <circle cx="220" cy="92" r="5" fill="#FFFFFF" />
          <circle cx="236" cy="92" r="5" fill="#FFFFFF" />
          <circle cx="222" cy="92" r="2.5" fill="#1F1C3D" />
          <circle cx="238" cy="92" r="2.5" fill="#1F1C3D" />
        </>
      );
    case "space-wars":
      return (
        <>
          <rect x="34" y="22" width="252" height="156" rx="22" fill="#1D183B" stroke="#6C4AD8" strokeWidth="4" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${66 + i * 52}, 48)`}>
              <rect x="4" y="0" width="22" height="14" rx="4" fill={i % 2 === 0 ? "#E65BD5" : "#45DDE0"} />
              <rect x="8" y="4" width="4" height="4" fill="#1D183B" />
              <rect x="18" y="4" width="4" height="4" fill="#1D183B" />
              <rect x="0" y="14" width="6" height="6" fill={i % 2 === 0 ? "#E65BD5" : "#45DDE0"} />
              <rect x="24" y="14" width="6" height="6" fill={i % 2 === 0 ? "#E65BD5" : "#45DDE0"} />
            </g>
          ))}
          {/* Shields */}
          <rect x="78" y="116" width="38" height="12" rx="4" fill="#21A179" />
          <rect x="142" y="116" width="38" height="12" rx="4" fill="#21A179" />
          <rect x="206" y="116" width="38" height="12" rx="4" fill="#21A179" />
          {/* Laser */}
          <rect x="158" y="76" width="6" height="28" rx="3" fill="#FFD84D" />
          {/* Ship */}
          <path d="M142 158H180L161 138L142 158Z" fill="#FFD84D" />
        </>
      );
    case "arcade-racing":
      return (
        <>
          <path d="M52 198L108 18H212L268 198H52Z" fill="#3B3B55" />
          <rect x="154" y="34" width="12" height="26" rx="5" fill="#FFD84D" />
          <rect x="154" y="78" width="12" height="28" rx="5" fill="#FFD84D" />
          <rect x="154" y="124" width="12" height="32" rx="5" fill="#FFD84D" />
          {/* Rival car */}
          <rect x="104" y="54" width="34" height="44" rx="10" fill="#45DDE0" stroke="#202033" strokeWidth="3" />
          {/* Player sports car */}
          <rect x="172" y="96" width="52" height="72" rx="14" fill="#FF5E7E" stroke="#202033" strokeWidth="3.5" />
          <rect x="180" y="110" width="36" height="22" rx="6" fill="#FFD84D" stroke="#202033" strokeWidth="2.5" />
          <path d="M188 172L198 194L208 172" fill="#FFD84D" />
        </>
      );
    case "car-dodger":
      return (
        <>
          <rect x="52" y="12" width="216" height="176" rx="14" fill="#3B3B55" />
          <line x1="106" y1="12" x2="106" y2="188" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="3" strokeDasharray="12 10" />
          <line x1="160" y1="12" x2="160" y2="188" stroke="#FFD84D" strokeWidth="3.5" />
          <line x1="214" y1="12" x2="214" y2="188" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="3" strokeDasharray="12 10" />
          <rect x="64" y="34" width="30" height="46" rx="8" fill="#7765E3" stroke="#202033" strokeWidth="2.5" />
          <rect x="172" y="42" width="30" height="46" rx="8" fill="#FFD84D" stroke="#202033" strokeWidth="2.5" />
          <circle cx="241" cy="70" r="14" fill="#45DDE0" fillOpacity="0.35" stroke="#45DDE0" strokeWidth="3" />
          <rect x="118" y="114" width="32" height="50" rx="9" fill="#FF6B6B" stroke="#202033" strokeWidth="3" />
        </>
      );
    case "endless-runner":
      return (
        <>
          <rect x="20" y="148" width="280" height="36" rx="12" fill="#21A179" />
          <rect x="20" y="142" width="280" height="12" rx="6" fill="#34D399" />
          {/* Sun */}
          <circle cx="246" cy="52" r="24" fill="#FFD84D" />
          {/* Runner hero */}
          <rect x="86" y="70" width="34" height="42" rx="12" fill="#7765E3" stroke="#202033" strokeWidth="3" />
          <circle cx="108" cy="84" r="5" fill="#FFFFFF" />
          <circle cx="110" cy="84" r="2.5" fill="#202033" />
          <path d="M90 112L80 128M112 112L126 124" stroke="#202033" strokeWidth="5" strokeLinecap="round" />
          {/* Obstacle */}
          <rect x="202" y="106" width="22" height="40" rx="6" fill="#FF5E7E" stroke="#202033" strokeWidth="3" />
          {/* Floating coin */}
          <circle cx="164" cy="56" r="13" fill="#FFD84D" stroke="#202033" strokeWidth="3" />
        </>
      );
    case "zombie-survival":
      return (
        <>
          <rect x="28" y="20" width="264" height="160" rx="22" fill="#E8F8EE" stroke="#21A179" strokeWidth="4" />
          {/* Survivor */}
          <circle cx="116" cy="106" r="20" fill="#7765E3" stroke="#202033" strokeWidth="3.5" />
          <rect x="130" y="100" width="24" height="10" rx="4" fill="#202033" />
          {/* Laser bolts */}
          <circle cx="174" cy="105" r="5" fill="#FFD84D" stroke="#202033" strokeWidth="2" />
          <circle cx="196" cy="105" r="5" fill="#FFD84D" stroke="#202033" strokeWidth="2" />
          {/* Goofy zombies */}
          <circle cx="228" cy="74" r="18" fill="#52C47C" stroke="#202033" strokeWidth="3" />
          <circle cx="222" cy="70" r="3" fill="#202033" />
          <circle cx="234" cy="70" r="3" fill="#202033" />
          <circle cx="242" cy="134" r="18" fill="#52C47C" stroke="#202033" strokeWidth="3" />
          <circle cx="236" cy="130" r="3" fill="#202033" />
          <circle cx="248" cy="130" r="3" fill="#202033" />
          {/* Medkit */}
          <rect x="64" y="50" width="26" height="22" rx="6" fill="#FFFFFF" stroke="#FF5E7E" strokeWidth="3" />
          <path d="M77 55V67M71 61H83" stroke="#FF5E7E" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    default:
      return (
        <>
          <circle cx="160" cy="100" r="54" fill={accent} fillOpacity="0.2" />
          <rect x="116" y="56" width="88" height="88" rx="22" fill={accent} stroke="#202033" strokeWidth="4" />
        </>
      );
  }
}
