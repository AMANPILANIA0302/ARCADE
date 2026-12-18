"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { CATEGORIES, GAMES } from "@/lib/games";
import { GameCard } from "@/components/game-card/GameCard";
import { CategoryCard } from "@/components/category-card/CategoryCard";
import { CategorySlug } from "@/lib/types";
import { useApp } from "@/components/providers/AppProvider";

function CategoriesContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const initialSort = searchParams.get("sort") === "popular" ? "popular" : "featured";
  const { stats } = useApp();

  const [query, setQuery] = useState(initialQ);
  const [selectedCat, setSelectedCat] = useState<CategorySlug | "all">("all");
  const [sort, setSort] = useState<"featured" | "popular" | "rating" | "new">(initialSort);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = GAMES.filter((g) => {
      if (selectedCat !== "all" && g.category !== selectedCat) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sort === "popular") {
        return (
          b.basePlays + (stats[b.slug]?.plays ?? 0) * 120 -
          (a.basePlays + (stats[a.slug]?.plays ?? 0) * 120)
        );
      }
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "new") return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
      return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
    });
  }, [query, selectedCat, sort, stats]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          All Gaming Worlds &amp; Library
        </h1>
        <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
          Browse six distinct worlds or filter across all {GAMES.length} playable browser games.
        </p>
      </div>

      {/* Category world cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((c) => (
          <CategoryCard key={c.slug} category={c} />
        ))}
      </div>

      {/* Filterable Full Library */}
      <section className="space-y-5 pt-4">
        <div
          className="rounded-3xl border p-4 flex flex-col lg:flex-row lg:items-center gap-4"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter games by title, tag, or style..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-sm font-semibold outline-none focus:ring-2 focus:ring-[#7765E3]/30"
              style={{
                backgroundColor: "var(--bg)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCat("all")}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                selectedCat === "all"
                  ? "bg-[#7765E3] text-white"
                  : "hover:bg-[#7765E3]/10"
              }`}
              style={
                selectedCat === "all"
                  ? undefined
                  : { backgroundColor: "var(--bg-subtle)", color: "var(--text-muted)" }
              }
            >
              All ({GAMES.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCat(cat.slug)}
                className="px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer"
                style={
                  selectedCat === cat.slug
                    ? { backgroundColor: cat.accent, color: "#FFFFFF" }
                    : { backgroundColor: "var(--bg-subtle)", color: "var(--text-muted)" }
                }
              >
                {cat.shortName}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 opacity-50" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="Sort games"
              className="px-3 py-2 rounded-xl border text-xs font-bold outline-none cursor-pointer"
              style={{
                backgroundColor: "var(--bg)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              <option value="featured">Featured</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="new">Newest First</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div
            className="rounded-3xl border p-12 text-center space-y-2"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
          >
            <p className="font-display text-xl font-bold">No matching games found</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Try clearing your search or choosing another gaming world.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((game) => (
              <GameCard key={game.slug} game={game} showPlays />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center text-sm opacity-60">
          Loading gaming worlds...
        </div>
      }
    >
      <CategoriesContent />
    </Suspense>
  );
}
