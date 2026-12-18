"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Mail, Lock, User, X, Sparkles } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { Logo } from "@/components/ui/Logo";

const AVATAR_CHOICES = [
  { emoji: "👾", color: "#7765E3" },
  { emoji: "🚀", color: "#45DDE0" },
  { emoji: "🎮", color: "#E65BD5" },
  { emoji: "⭐", color: "#FFD84D" },
  { emoji: "🏎️", color: "#FF5E7E" },
  { emoji: "🧠", color: "#21A179" },
];

export function AuthModal() {
  const { authModalOpen, authModalTab, closeAuthModal, login, sound } = useApp();
  const [tab, setTab] = useState<"login" | "register" | "forgot">(authModalTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    setTab(authModalTab);
    setError("");
    setResetSent(false);
  }, [authModalTab, authModalOpen]);

  if (!authModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (tab === "forgot") {
      setResetSent(true);
      sound("correct");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    const chosen = AVATAR_CHOICES[avatarIdx];
    const displayName =
      tab === "register" && name.trim()
        ? name.trim()
        : trimmedEmail.split("@")[0].replace(/[._-]/g, " ");

    login({
      id: `local-${Date.now()}`,
      name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
      email: trimmedEmail,
      avatarColor: chosen.color,
      avatarEmoji: chosen.emoji,
      provider: "email",
      joinedAt: new Date().toISOString(),
      bio: "ArcadeHub high-score explorer",
    });
    sound("win");
    closeAuthModal();
  };

  const handleGoogleSignIn = () => {
    login({
      id: `google-${Date.now()}`,
      name: "Arcade Player",
      email: "player@arcadehub.demo",
      avatarColor: "#7765E3",
      avatarEmoji: "🎮",
      provider: "google",
      joinedAt: new Date().toISOString(),
      bio: "Connected via demo Google sign-in",
    });
    sound("win");
    closeAuthModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202033]/45 backdrop-blur-sm animate-pop-in"
      role="dialog"
      aria-modal="true"
      aria-label="Account access"
      onClick={closeAuthModal}
    >
      <div
        className="w-full max-w-md rounded-3xl border p-6 sm:p-7 relative shadow-2xl"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-2 rounded-full transition-colors cursor-pointer"
          style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-muted)" }}
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center mb-5">
          <Logo size={42} showWordmark={false} />
          <h2 className="font-display text-2xl font-bold mt-2">
            {tab === "login"
              ? "Welcome back!"
              : tab === "register"
              ? "Create your ArcadeHub ID"
              : "Reset your password"}
          </h2>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {tab === "login"
              ? "Save favorites, track high scores & personal streaks."
              : tab === "register"
              ? "Pick your avatar and start climbing leaderboards."
              : "Enter your email to receive a demo password reset confirmation."}
          </p>
        </div>

        {tab !== "forgot" && (
          <div
            className="grid grid-cols-2 p-1 rounded-2xl mb-5"
            style={{ backgroundColor: "var(--bg-subtle)" }}
          >
            {(["login", "register"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setTab(item);
                  setError("");
                  sound("click");
                }}
                className={`py-2 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                  tab === item ? "shadow-sm" : "opacity-70 hover:opacity-100"
                }`}
                style={
                  tab === item
                    ? { backgroundColor: "var(--bg-elevated)", color: "#7765E3" }
                    : { color: "var(--text-muted)" }
                }
              >
                {item === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>
        )}

        {tab === "forgot" && resetSent ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 className="w-12 h-12 mx-auto text-[#1DA178]" />
            <h3 className="font-display text-lg font-bold">Reset link simulated!</h3>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              In production with Supabase Auth, a password reset email is sent to{" "}
              <strong style={{ color: "var(--text)" }}>{email}</strong>.
            </p>
            <button
              type="button"
              onClick={() => setTab("login")}
              className="mt-2 px-5 py-2.5 rounded-2xl bg-[#7765E3] text-white font-bold text-sm hover:bg-[#6351D1] transition cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === "register" && (
              <>
                <div className="flex items-center justify-center gap-2 pb-1">
                  {AVATAR_CHOICES.map((av, idx) => (
                    <button
                      key={av.emoji}
                      type="button"
                      onClick={() => {
                        setAvatarIdx(idx);
                        sound("pop");
                      }}
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg transition-transform cursor-pointer ${
                        avatarIdx === idx
                          ? "scale-110 ring-2 ring-[#7765E3] ring-offset-2"
                          : "opacity-75 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: av.color }}
                      aria-label={`Select avatar ${av.emoji}`}
                    >
                      {av.emoji}
                    </button>
                  ))}
                </div>
                <label className="block">
                  <span className="text-xs font-bold mb-1 block" style={{ color: "var(--text-muted)" }}>
                    Display name
                  </span>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="ArcadeNinja"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-sm outline-none focus:ring-2 focus:ring-[#7765E3]/40"
                      style={{
                        backgroundColor: "var(--bg)",
                        borderColor: "var(--border)",
                        color: "var(--text)",
                      }}
                    />
                  </div>
                </label>
              </>
            )}

            <label className="block">
              <span className="text-xs font-bold mb-1 block" style={{ color: "var(--text-muted)" }}>
                Email address
              </span>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-sm outline-none focus:ring-2 focus:ring-[#7765E3]/40"
                  style={{
                    backgroundColor: "var(--bg)",
                    borderColor: "var(--border)",
                    color: "var(--text)",
                  }}
                />
              </div>
            </label>

            {tab !== "forgot" && (
              <label className="block">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                    Password
                  </span>
                  {tab === "login" && (
                    <button
                      type="button"
                      onClick={() => setTab("forgot")}
                      className="text-xs font-bold text-[#7765E3] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-sm outline-none focus:ring-2 focus:ring-[#7765E3]/40"
                    style={{
                      backgroundColor: "var(--bg)",
                      borderColor: "var(--border)",
                      color: "var(--text)",
                    }}
                  />
                </div>
              </label>
            )}

            {error && (
              <p className="text-xs font-bold text-[#E54865] bg-[#FFE8EC] px-3 py-2 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#7765E3] hover:bg-[#6351D1] text-white font-display font-semibold text-base shadow-md shadow-[#7765E3]/25 transition active:scale-[0.98] cursor-pointer"
            >
              {tab === "login"
                ? "Sign In"
                : tab === "register"
                ? "Create Account"
                : "Send Reset Link"}
            </button>

            {tab !== "forgot" && (
              <>
                <div className="relative py-1 flex items-center gap-3">
                  <div className="h-px flex-1" style={{ backgroundColor: "var(--border)" }} />
                  <span className="text-[11px] font-bold uppercase tracking-wider opacity-50">
                    or
                  </span>
                  <div className="h-px flex-1" style={{ backgroundColor: "var(--border)" }} />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full py-2.5 px-4 rounded-2xl border font-bold text-sm flex items-center justify-center gap-2.5 transition hover:border-[#7765E3] cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg)",
                    borderColor: "var(--border)",
                    color: "var(--text)",
                  }}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </>
            )}

            {tab === "forgot" && (
              <button
                type="button"
                onClick={() => setTab("login")}
                className="w-full py-2 text-xs font-bold text-[#7765E3] hover:underline cursor-pointer"
              >
                ← Back to login
              </button>
            )}

            <p className="text-[11px] text-center pt-1 flex items-center justify-center gap-1" style={{ color: "var(--text-soft)" }}>
              <Sparkles className="w-3 h-3 text-[#7765E3]" />
              Local demo auth · structured for Supabase drop-in
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
