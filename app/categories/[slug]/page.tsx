import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import {
  CATEGORIES,
  getCategoryBySlug,
  getGamesByCategory,
} from "@/lib/games";
import { CategoryIllustration } from "@/components/artwork/CategoryIllustration";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { GameCard } from "@/components/game-card/GameCard";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const games = getGamesByCategory(category.slug);
  const otherCategories = CATEGORIES.filter((c) => c.slug !== category.slug);

  const isPixelWorld = category.slug === "retro-arcade";
  const isBoardWorld = category.slug === "strategy-zone";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-10">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm font-bold transition hover:text-[#7765E3]"
        style={{ color: "var(--text-muted)" }}
      >
        <ArrowLeft className="w-4 h-4" />
        All Categories
      </Link>

      {/* Distinct world hero banner */}
      <section
        className="rounded-[2rem] border-2 overflow-hidden relative p-6 sm:p-10 shadow-md"
        style={{
          backgroundColor: category.accentSoft,
          borderColor: `${category.accent}35`,
        }}
      >
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div className="lg:col-span-7 space-y-3">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: category.accent }}
            >
              <CategoryIcon name={category.iconName} className="w-3.5 h-3.5" />
              {category.badgeText}
            </span>

            <h1
              className={`font-display text-4xl sm:text-5xl font-bold tracking-tight ${
                isPixelWorld ? "tracking-wide" : ""
              }`}
              style={{ color: "#202033" }}
            >
              {category.name}
            </h1>

            <p className="text-base sm:text-lg font-bold" style={{ color: category.accent }}>
              {category.tagline}
            </p>

            <p className="text-sm sm:text-base max-w-2xl leading-relaxed text-[#46465F]">
              {category.description}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="px-3.5 py-1.5 rounded-full bg-white text-[#202033] text-xs font-extrabold shadow-sm">
                {games.length} Playable Now
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/75 text-[#46465F] text-xs font-bold">
                World vibe: {category.personality}
              </span>
              {isBoardWorld && (
                <span className="px-3.5 py-1.5 rounded-full bg-[#21A179]/15 text-[#146C51] text-xs font-bold">
                  AI &amp; Strategy Ready
                </span>
              )}
              {isPixelWorld && (
                <span className="px-3.5 py-1.5 rounded-full bg-[#202033] text-[#FFD84D] text-[10px] font-pixel">
                  INSERT COIN
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[300px] animate-float-slow">
              <CategoryIllustration slug={category.slug} />
            </div>
          </div>
        </div>
      </section>

      {/* Games in this world */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Play in {category.name}
          </h2>
          <span
            className="text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1"
            style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-muted)" }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: category.accent }} />
            Expanding toward {category.targetCount}+ games
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {games.map((game) => (
            <GameCard key={game.slug} game={game} showPlays />
          ))}
        </div>
      </section>

      {/* Explore other worlds strip */}
      <section className="pt-4 space-y-4">
        <h3 className="font-display text-xl font-bold">Explore Other Worlds</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {otherCategories.map((c) => (
            <Link
              key={c.slug}
              href={`/categories/${c.slug}`}
              className="arcade-card p-3.5 flex items-center gap-2.5"
            >
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: c.accentSoft, color: c.accent }}
              >
                <CategoryIcon name={c.iconName} className="w-4.5 h-4.5" />
              </span>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm truncate" style={{ color: "var(--text)" }}>
                  {c.shortName}
                </p>
                <p className="text-[11px] font-semibold" style={{ color: "var(--text-soft)" }}>
                  {getGamesByCategory(c.slug).length} games
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
