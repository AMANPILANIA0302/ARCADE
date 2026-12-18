"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Grid3X3,
  Home,
  LogIn,
  Menu,
  Moon,
  Music,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useApp } from "@/components/providers/AppProvider";
import { searchGames, getCategoryBySlug } from "@/lib/games";
import { t } from "@/lib/i18n";
import { GameArtwork } from "@/components/artwork/GameArtwork";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    settings,
    updateSettings,
    user,
    openAuthModal,
    sound,
  } = useApp();
  const dict = t(settings.language);

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchGames(query).slice(0, 6);
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSettingsOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length === 1) {
      router.push(`/game/${results[0].slug}`);
      setQuery("");
      setSearchFocused(false);
    } else if (query.trim()) {
      router.push(`/categories?q=${encodeURIComponent(query.trim())}`);
      setSearchFocused(false);
    }
  };

  const navLinkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-sm font-bold transition-all ${
      active
        ? "bg-[#7765E3] text-white shadow-sm shadow-[#7765E3]/25"
        : "hover:bg-[#7765E3]/10"
    }`;

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: "var(--bg-glass)",
        borderColor: "var(--border)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
        {/* Left: Logo + Main Links */}
        <div className="flex items-center gap-3 lg:gap-6 shrink-0">
          <Link
            href="/"
            className="flex items-center hover:scale-[1.02] transition-transform"
            aria-label="ArcadeHub Home"
          >
            <Logo size={38} />
          </Link>

          <nav className="hidden md:flex items-center gap-1.5" aria-label="Primary">
            <Link
              href="/"
              className={navLinkClass(pathname === "/")}
              style={pathname === "/" ? undefined : { color: "var(--text)" }}
            >
              <Home className="w-4 h-4" />
              <span>{dict.navHome}</span>
            </Link>
            <Link
              href="/categories"
              className={navLinkClass(pathname.startsWith("/categories"))}
              style={pathname.startsWith("/categories") ? undefined : { color: "var(--text)" }}
            >
              <Grid3X3 className="w-4 h-4" />
              <span>{dict.navCategories}</span>
            </Link>
          </nav>
        </div>

        {/* Center: Search Bar */}
        <div ref={searchWrapRef} className="relative flex-1 max-w-md hidden sm:block">
          <form onSubmit={handleSearchSubmit}>
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--text-soft)" }}
            />
            <input
              type="search"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder={dict.navSearchPlaceholder}
              aria-label="Search games"
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-sm font-semibold outline-none transition-all focus:ring-2 focus:ring-[#7765E3]/35 focus:border-[#7765E3]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            />
          </form>

          {searchFocused && query.trim().length > 0 && (
            <div
              className="absolute top-full mt-2 left-0 right-0 rounded-2xl border shadow-xl overflow-hidden z-50 animate-pop-in"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border)",
              }}
            >
              {results.length === 0 ? (
                <div className="p-4 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                  {dict.noGamesFound}
                </div>
              ) : (
                <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {results.map((game) => {
                    const cat = getCategoryBySlug(game.category);
                    return (
                      <Link
                        key={game.slug}
                        href={`/game/${game.slug}`}
                        onClick={() => {
                          setQuery("");
                          setSearchFocused(false);
                          sound("click");
                        }}
                        className="flex items-center gap-3 p-2.5 hover:bg-[#7765E3]/8 transition-colors"
                      >
                        <div className="w-14 h-9 rounded-lg overflow-hidden shrink-0 border" style={{ borderColor: "var(--border)" }}>
                          <GameArtwork
                            slug={game.slug}
                            accent={game.accent}
                            secondary={game.secondary}
                            bgTint={game.bgTint}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>
                            {game.title}
                          </p>
                          <p className="text-[11px] font-semibold truncate" style={{ color: cat?.accent }}>
                            {cat?.name}
                          </p>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#7765E3]/10 text-[#7765E3]">
                          Play
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Account + Settings */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <Link
              href="/profile"
              className="hidden sm:inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-2xl border transition hover:border-[#7765E3]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border)",
              }}
            >
              <span
                className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shadow-sm"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.avatarEmoji}
              </span>
              <span className="text-sm font-bold max-w-[100px] truncate" style={{ color: "var(--text)" }}>
                {user.name}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                sound("click");
                openAuthModal("login");
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border font-bold text-sm transition hover:border-[#7765E3] hover:text-[#7765E3] cursor-pointer"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              <LogIn className="w-4 h-4" />
              <span>{dict.navLogin}</span>
            </button>
          )}

          {/* Settings Quick Dropdown */}
          <div ref={settingsRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setSettingsOpen((o) => !o);
                sound("click");
              }}
              aria-label="Settings"
              aria-expanded={settingsOpen}
              className="inline-flex items-center justify-center w-10 h-10 rounded-2xl border transition hover:border-[#7765E3] hover:text-[#7765E3] cursor-pointer"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: settingsOpen ? "#7765E3" : "var(--border)",
                color: settingsOpen ? "#7765E3" : "var(--text)",
              }}
            >
              <Settings className="w-4.5 h-4.5" />
            </button>

            {settingsOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-64 rounded-2xl border shadow-xl p-3 z-50 animate-pop-in space-y-1.5"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border)",
                }}
              >
                <p className="text-[11px] font-extrabold uppercase tracking-wider px-2 pb-1" style={{ color: "var(--text-soft)" }}>
                  Quick Preferences
                </p>

                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ theme: settings.theme === "light" ? "dark" : "light" });
                    sound("pop");
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#7765E3]/10 text-sm font-bold cursor-pointer"
                  style={{ color: "var(--text)" }}
                >
                  <span className="flex items-center gap-2">
                    {settings.theme === "light" ? (
                      <Sun className="w-4 h-4 text-[#F59E0B]" />
                    ) : (
                      <Moon className="w-4 h-4 text-[#7765E3]" />
                    )}
                    Appearance
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#7765E3]/12 text-[#7765E3] capitalize">
                    {settings.theme}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ soundEnabled: !settings.soundEnabled });
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#7765E3]/10 text-sm font-bold cursor-pointer"
                  style={{ color: "var(--text)" }}
                >
                  <span className="flex items-center gap-2">
                    {settings.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#1DA178]" />
                    ) : (
                      <VolumeX className="w-4 h-4 opacity-50" />
                    )}
                    Sound FX
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      settings.soundEnabled
                        ? "bg-[#1DA178]/15 text-[#1DA178]"
                        : "bg-slate-200/70 text-slate-500"
                    }`}
                  >
                    {settings.soundEnabled ? "On" : "Off"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ musicEnabled: !settings.musicEnabled });
                    sound("pop");
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#7765E3]/10 text-sm font-bold cursor-pointer"
                  style={{ color: "var(--text)" }}
                >
                  <span className="flex items-center gap-2">
                    <Music className="w-4 h-4 text-[#E65BD5]" />
                    Arcade Music
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      settings.musicEnabled
                        ? "bg-[#E65BD5]/15 text-[#E65BD5]"
                        : "bg-slate-200/70 text-slate-500"
                    }`}
                  >
                    {settings.musicEnabled ? "On" : "Off"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateSettings({
                      animations: settings.animations === "full" ? "reduced" : "full",
                    });
                    sound("pop");
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#7765E3]/10 text-sm font-bold cursor-pointer"
                  style={{ color: "var(--text)" }}
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#45DDE0]" />
                    Animations
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#45DDE0]/20 text-[#0F9DA1] capitalize">
                    {settings.animations}
                  </span>
                </button>

                <div className="pt-1 border-t" style={{ borderColor: "var(--border)" }}>
                  <Link
                    href="/settings"
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#7765E3] text-white text-xs font-bold hover:bg-[#6351D1] transition"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    All {dict.navSettings}
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((m) => !m)}
            aria-label="Toggle menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-2xl border cursor-pointer"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="md:hidden border-t px-4 pb-4 pt-3 space-y-3 animate-pop-in"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border)",
          }}
        >
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.navSearchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-sm outline-none"
              style={{
                backgroundColor: "var(--bg)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            />
          </form>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className={navLinkClass(pathname === "/")}
              style={pathname === "/" ? undefined : { color: "var(--text)", backgroundColor: "var(--bg-subtle)" }}
            >
              <Home className="w-4 h-4" />
              {dict.navHome}
            </Link>
            <Link
              href="/categories"
              className={navLinkClass(pathname.startsWith("/categories"))}
              style={pathname.startsWith("/categories") ? undefined : { color: "var(--text)", backgroundColor: "var(--bg-subtle)" }}
            >
              <Grid3X3 className="w-4 h-4" />
              {dict.navCategories}
            </Link>
            <Link
              href="/settings"
              className={navLinkClass(pathname === "/settings")}
              style={pathname === "/settings" ? undefined : { color: "var(--text)", backgroundColor: "var(--bg-subtle)" }}
            >
              <Settings className="w-4 h-4" />
              {dict.navSettings}
            </Link>
            {user ? (
              <Link
                href="/profile"
                className={navLinkClass(pathname === "/profile")}
                style={pathname === "/profile" ? undefined : { color: "var(--text)", backgroundColor: "var(--bg-subtle)" }}
              >
                <span>{user.avatarEmoji}</span>
                {dict.navProfile}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal("login");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-sm font-bold cursor-pointer"
                style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text)" }}
              >
                <LogIn className="w-4 h-4" />
                {dict.navLogin}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
