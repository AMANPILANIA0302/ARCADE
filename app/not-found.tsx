import Link from "next/link";
import { Home, Grid3X3 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
      <div className="text-6xl">🕹️</div>
      <h1 className="font-display text-4xl font-bold">Level Not Found</h1>
      <p className="text-sm" style={{ color: "var(--text-muted)" }}>
        This arcade cabinet seems to be unplugged. Let&apos;s jump back to the main floor!
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#7765E3] text-white font-display font-bold text-sm shadow-md"
        >
          <Home className="w-4 h-4" /> Home
        </Link>
        <Link
          href="/categories"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border font-display font-bold text-sm"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
        >
          <Grid3X3 className="w-4 h-4" /> Categories
        </Link>
      </div>
    </div>
  );
}
