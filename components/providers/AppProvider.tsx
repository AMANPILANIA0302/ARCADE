"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  Difficulty,
  GamePlayRecord,
  SoundType,
  StoredGameStats,
  UserProfile,
  UserSettings,
} from "@/lib/types";
import {
  DEFAULT_SETTINGS,
  clearUserGameData,
  incrementGamePlayCount,
  loadAllStats,
  loadFavorites,
  loadHistory,
  loadSettings,
  loadUser,
  recordGameResult,
  saveFavorites,
  saveSettings,
  saveUser,
} from "@/lib/storage";
import { playSound, setBackgroundMusic } from "@/lib/sound";

interface AppContextValue {
  hydrated: boolean;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetSettings: () => void;
  user: UserProfile | null;
  login: (user: UserProfile) => void;
  logout: () => void;
  favorites: string[];
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  stats: Record<string, StoredGameStats>;
  history: GamePlayRecord[];
  recordScore: (
    slug: string,
    score: number,
    difficulty: Difficulty | undefined,
    durationSec: number
  ) => boolean;
  trackPlayStart: (slug: string) => void;
  clearGameData: () => void;
  sound: (type: SoundType) => void;
  authModalOpen: boolean;
  openAuthModal: (tab?: "login" | "register" | "forgot") => void;
  closeAuthModal: () => void;
  authModalTab: "login" | "register" | "forgot";
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [stats, setStats] = useState<Record<string, StoredGameStats>>({});
  const [history, setHistory] = useState<GamePlayRecord[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "register" | "forgot">("login");

  useEffect(() => {
    const s = loadSettings();
    setSettings(s);
    setUser(loadUser());
    setFavorites(loadFavorites());
    setStats(loadAllStats());
    setHistory(loadHistory());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.setAttribute("data-theme", settings.theme);
    document.documentElement.setAttribute("data-animations", settings.animations);
    document.documentElement.setAttribute("lang", settings.language);
    setBackgroundMusic(settings.musicEnabled);
  }, [settings, hydrated]);

  useEffect(() => {
    return () => setBackgroundMusic(false);
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
  }, []);

  const login = useCallback((profile: UserProfile) => {
    setUser(profile);
    saveUser(profile);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    saveUser(null);
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(slug);
      const next = exists ? prev.filter((s) => s !== slug) : [slug, ...prev];
      saveFavorites(next);
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (slug: string) => favorites.includes(slug),
    [favorites]
  );

  const recordScore = useCallback(
    (
      slug: string,
      score: number,
      difficulty: Difficulty | undefined,
      durationSec: number
    ) => {
      const res = recordGameResult(
        slug,
        score,
        difficulty,
        durationSec,
        settings.saveHistory
      );
      setStats({ ...res.stats });
      setHistory([...res.history]);
      return res.isNewBest;
    },
    [settings.saveHistory]
  );

  const trackPlayStart = useCallback((slug: string) => {
    const next = incrementGamePlayCount(slug);
    setStats({ ...next });
  }, []);

  const clearGameData = useCallback(() => {
    clearUserGameData();
    setFavorites([]);
    setStats({});
    setHistory([]);
  }, []);

  const sound = useCallback(
    (type: SoundType) => {
      playSound(type, settings.soundEnabled);
    },
    [settings.soundEnabled]
  );

  const openAuthModal = useCallback((tab: "login" | "register" | "forgot" = "login") => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  return (
    <AppContext.Provider
      value={{
        hydrated,
        settings,
        updateSettings,
        resetSettings,
        user,
        login,
        logout,
        favorites,
        toggleFavorite,
        isFavorite,
        stats,
        history,
        recordScore,
        trackPlayStart,
        clearGameData,
        sound,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        authModalTab,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
