"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Category } from "@/lib/types";
import { getGamesByCategory } from "@/lib/games";
import { CategoryIllustration } from "@/components/artwork/CategoryIllustration";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { useApp } from "@/components/providers/AppProvider";
import { t } from "@/lib/i18n";

export function CategoryCard({ category }: { category: Category }) {
  const { settings, sound } = useApp();
  const dict = t(settings.language);
  const count = getGamesByCategory(category.slug).length;

  return (
    <Link
      href={`/categories/${category.slug}`}
      onClick={() => sound("click")}
      className="arcade-card group overflow-hidden flex flex-col h-full"
    >
      {/* Top illustration band */}
      <div
        className="relative h-36 px-5 pt-4 flex items-center justify-center overflow-hidden"
        style={{ backgroundColor: category.accentSoft }}
      >
        <div className="w-full max-w-[200px] h-full transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-1">
          <CategoryIllustration slug={category.slug} />
        </div>
        <span
          className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white/90 shadow-sm"
          style={{ color: category.accent }}
        >
          <CategoryIcon name={category.iconName} className="w-3.5 h-3.5" />
          {category.badgeText}
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-xl" style={{ color: "var(--text)" }}>
            {category.name}
          </h3>
          <span
            className="text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0"
            style={{ backgroundColor: category.accentSoft, color: category.accent }}
          >
            {count} {dict.gamesCount.split(" ")[0]}
          </span>
        </div>

        <p className="text-sm mt-2 leading-relaxed line-clamp-2" style={{ color: "var(--text-muted)" }}>
          {category.description}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between">
          <span className="text-xs font-bold" style={{ color: "var(--text-soft)" }}>
            {category.personality.split(",")[0]}
          </span>
          <span
            className="inline-flex items-center gap-1 text-sm font-extrabold transition-transform group-hover:translate-x-1"
            style={{ color: category.accent }}
          >
            {dict.exploreWorld}
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
