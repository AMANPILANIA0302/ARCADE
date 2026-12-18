"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Cloud,
  Download,
  Globe,
  Moon,
  Music,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { LANGUAGE_OPTIONS, t } from "@/lib/i18n";
import { exportUserDataJson } from "@/lib/storage";
import { getCloudSyncStatus } from "@/lib/supabase";

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    resetSettings,
    clearGameData,
    user,
    logout,
    openAuthModal,
    sound,
  } = useApp();
  const dict = t(settings.language);
  const cloud = getCloudSyncStatus();
  const [notice, setNotice] = useState("");

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  };

  const handleExport = () => {
    const json = exportUserDataJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "arcadehub-data.json";
    a.click();
    URL.revokeObjectURL(url);
    sound("correct");
    flashNotice("Exported your local ArcadeHub data!");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">{dict.settingsTitle}</h1>
        <p className="text-sm sm:text-base mt-1" style={{ color: "var(--text-muted)" }}>
          {dict.settingsSubtitle}
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#E7F7F1] border border-[#21A179]/40 px-4 py-3 text-sm font-bold text-[#146C51] flex items-center gap-2 animate-pop-in">
          <CheckCircle2 className="w-4 h-4" />
          {notice}
        </div>
      )}

      {/* Appearance */}
      <section
        className="rounded-3xl border p-6 space-y-4"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        <h2 className="font-display text-xl font-bold">Appearance &amp; Motion</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(["light", "dark"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                updateSettings({ theme: mode });
                sound("pop");
              }}
              className={`p-4 rounded-2xl border-2 flex items-center gap-3 text-left transition cursor-pointer ${
                settings.theme === mode
                  ? "border-[#7765E3] bg-[#7765E3]/8"
                  : "hover:border-[#7765E3]/40"
              }`}
              style={{ borderColor: settings.theme === mode ? "#7765E3" : "var(--border)" }}
            >
              <span className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#7765E3]/15 text-[#7765E3]">
                {mode === "light" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </span>
              <div>
                <p className="font-bold capitalize">{mode} Theme</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {mode === "light" ? "Crisp bright retro-arcade (default)" : "Low-glare evening arcade mode"}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#45DDE0]" />
            <div>
              <p className="font-bold text-sm">Animation Preference</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Switch between lively transitions and reduced motion.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              updateSettings({
                animations: settings.animations === "full" ? "reduced" : "full",
              });
              sound("click");
            }}
            className="px-4 py-2 rounded-xl text-xs font-extrabold capitalize cursor-pointer bg-[#7765E3]/12 text-[#7765E3]"
          >
            {settings.animations}
          </button>
        </div>
      </section>

      {/* Audio */}
      <section
        className="rounded-3xl border p-6 space-y-4"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        <h2 className="font-display text-xl font-bold">Audio Preferences</h2>

        <ToggleRow
          icon={<Volume2 className="w-5 h-5 text-[#1DA178]" />}
          title="Sound Effects (SFX)"
          description="Tactile clicks, pops, coin chimes, and retro game audio."
          checked={settings.soundEnabled}
          onChange={(v) => updateSettings({ soundEnabled: v })}
        />

        <ToggleRow
          icon={<Music className="w-5 h-5 text-[#E65BD5]" />}
          title="Background Chiptune Music"
          description="Soft optional retro synth loop (plays after interaction)."
          checked={settings.musicEnabled}
          onChange={(v) => updateSettings({ musicEnabled: v })}
        />
      </section>

      {/* Language */}
      <section
        className="rounded-3xl border p-6 space-y-4"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#7765E3]" /> Language
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {LANGUAGE_OPTIONS.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                updateSettings({ language: lang.code });
                sound("pop");
              }}
              className={`py-3 px-4 rounded-2xl border-2 text-sm font-bold transition cursor-pointer ${
                settings.language === lang.code
                  ? "border-[#7765E3] bg-[#7765E3] text-white"
                  : ""
              }`}
              style={
                settings.language === lang.code
                  ? undefined
                  : { borderColor: "var(--border)", color: "var(--text)" }
              }
            >
              {lang.native}
            </button>
          ))}
        </div>
      </section>

      {/* Privacy & Account */}
      <section
        className="rounded-3xl border p-6 space-y-4"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#21A179]" /> Privacy &amp; Account
        </h2>

        <ToggleRow
          icon={<Sparkles className="w-5 h-5 text-[#7765E3]" />}
          title="Save Game History"
          description="Keep your recently played games and scores locally."
          checked={settings.saveHistory}
          onChange={(v) => updateSettings({ saveHistory: v })}
        />

        <ToggleRow
          icon={<Globe className="w-5 h-5 text-[#F59E0B]" />}
          title="Personalized Suggestions"
          description="Tailor homepage recommendations from favorites and history."
          checked={settings.showRecommendations}
          onChange={(v) => updateSettings({ showRecommendations: v })}
        />

        <div className="rounded-2xl p-4 flex items-start gap-3 text-xs" style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-muted)" }}>
          <Cloud className="w-4 h-4 text-[#7765E3] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold" style={{ color: "var(--text)" }}>
              Storage mode: {cloud.mode.toUpperCase()}
            </p>
            <p className="mt-0.5">{cloud.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          {user ? (
            <button
              type="button"
              onClick={() => {
                logout();
                flashNotice("Signed out.");
              }}
              className="px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              Sign Out ({user.name})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="px-4 py-2.5 rounded-xl bg-[#7765E3] text-white text-xs font-bold cursor-pointer"
            >
              Sign In / Create ID
            </button>
          )}
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer hover:border-[#7765E3]"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            <Download className="w-3.5 h-3.5" /> Export Data
          </button>
          <button
            type="button"
            onClick={() => {
              resetSettings();
              flashNotice("Preferences reset to defaults.");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer hover:border-[#F59E0B]"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Settings
          </button>
          <button
            type="button"
            onClick={() => {
              clearGameData();
              sound("click");
              flashNotice("Local scores, history & favorites cleared.");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E54865]/40 text-[#E54865] text-xs font-bold cursor-pointer hover:bg-[#FFE8EC]"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Game Data
          </button>
        </div>
      </section>
    </div>
  );
}

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="flex items-start gap-3">
        <span className="mt-0.5">{icon}</span>
        <div>
          <p className="font-bold text-sm">{title}</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {description}
          </p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
          checked ? "bg-[#7765E3]" : "bg-slate-300"
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
