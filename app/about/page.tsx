import Link from "next/link";
import { CATEGORIES, GAMES } from "@/lib/games";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-8 space-y-8">
      <div className="space-y-3">
        <span className="px-3 py-1 rounded-full bg-[#EFEBFF] text-[#7765E3] text-xs font-extrabold uppercase">
          About ArcadeHub
        </span>
        <h1 className="font-display text-4xl font-bold">
          One retro-modern brand, six gaming worlds.
        </h1>
        <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
          ArcadeHub is built for instant joy in the browser—no downloads, no clutter, and no endless dark neon walls. Every game gets its own crafted interface, controls, audio feedback, and dedicated URL.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/categories/${c.slug}`}
            className="arcade-card p-5 space-y-1.5"
          >
            <h2 className="font-display text-lg font-bold" style={{ color: c.accent }}>
              {c.name}
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              {c.tagline}
            </p>
          </Link>
        ))}
      </div>

      <div className="rounded-3xl border p-6 space-y-2" style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}>
        <h2 className="font-display text-xl font-bold">Growing Library Promise</h2>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          We currently ship <strong>{GAMES.length} completely playable games</strong> engineered with React and HTML5 Canvas, expanding steadily toward 100+ curated titles alongside future Supabase cloud saves and global leaderboards.
        </p>
      </div>
    </div>
  );
}
