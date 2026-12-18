"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, Sparkles, Star } from "lucide-react";
import { getCategoryBySlug, getFeaturedGames } from "@/lib/games";
import { GameArtwork } from "@/components/artwork/GameArtwork";
import { useApp } from "@/components/providers/AppProvider";
import { t } from "@/lib/i18n";

export function FeaturedSlideshow() {
  const slides = getFeaturedGames();
  const { settings, sound } = useApp();
  const dict = t(settings.language);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[index] ?? slides[0];
  const category = getCategoryBySlug(current.category);

  const goPrev = () => {
    setIndex((i) => (i - 1 + slides.length) % slides.length);
    sound("click");
  };

  const goNext = () => {
    setIndex((i) => (i + 1) % slides.length);
    sound("click");
  };

  return (
    <section
      className="relative rounded-[2rem] border overflow-hidden shadow-lg"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border)",
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured Games"
    >
      {/* Subtle themed tint */}
      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-500"
        style={{
          background: `radial-gradient(circle at 85% 25%, ${current.accent}24, transparent 52%), radial-gradient(circle at 12% 85%, ${current.secondary}22, transparent 48%)`,
        }}
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-6 p-6 sm:p-8 lg:p-11 min-h-[360px] lg:min-h-[410px]">
        {/* Text side */}
        <div className="lg:col-span-6 space-y-4 z-10 order-2 lg:order-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: current.accent }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Featured
            </span>
            <Link
              href={`/categories/${current.category}`}
              className="px-3 py-1 rounded-full text-xs font-bold border transition hover:border-[#7765E3]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border)",
                color: category?.accent ?? "#7765E3",
              }}
            >
              {category?.name}
            </Link>
            <span
              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
              style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-muted)" }}
            >
              <Star className="w-3.5 h-3.5 fill-[#FFD84D] text-[#F59E0B]" />
              {current.rating.toFixed(1)}
            </span>
          </div>

          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06]"
            style={{ color: "var(--text)" }}
          >
            {current.title}
          </h1>

          <p
            className="text-sm sm:text-base leading-relaxed max-w-xl"
            style={{ color: "var(--text-muted)" }}
          >
            {current.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={`/game/${current.slug}`}
              onClick={() => sound("pop")}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#7765E3] hover:bg-[#6351D1] text-white font-display font-bold text-base shadow-lg shadow-[#7765E3]/30 transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <Play className="w-5 h-5 fill-current" />
              {dict.playNow}
            </Link>
            <Link
              href={`/categories/${current.category}`}
              className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-2xl border font-bold text-sm transition hover:border-[#7765E3]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              More {category?.shortName}
            </Link>
          </div>
        </div>

        {/* Artwork side */}
        <div className="lg:col-span-6 relative order-1 lg:order-2">
          <Link
            href={`/game/${current.slug}`}
            className="block relative rounded-3xl overflow-hidden border-2 shadow-xl aspect-[16/10] transition-transform duration-300 hover:scale-[1.015]"
            style={{ borderColor: `${current.accent}55`, backgroundColor: current.bgTint }}
          >
            <GameArtwork
              slug={current.slug}
              accent={current.accent}
              secondary={current.secondary}
              bgTint={current.bgTint}
            />
          </Link>
        </div>
      </div>

      {/* Controls & Indicators */}
      <div className="relative z-10 px-6 sm:px-8 lg:px-11 pb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => {
                setIndex(idx);
                sound("click");
              }}
              aria-label={`Show slide ${idx + 1}: ${s.title}`}
              aria-current={idx === index}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                idx === index ? "w-8 bg-[#7765E3]" : "w-2.5 bg-[#7765E3]/25 hover:bg-[#7765E3]/50"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous featured game"
            className="w-9 h-9 rounded-xl border flex items-center justify-center transition hover:border-[#7765E3] hover:text-[#7765E3] cursor-pointer"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            <ChevronLeft className="w-4.5 h-4.5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next featured game"
            className="w-9 h-9 rounded-xl border flex items-center justify-center transition hover:border-[#7765E3] hover:text-[#7765E3] cursor-pointer"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            <ChevronRight className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
