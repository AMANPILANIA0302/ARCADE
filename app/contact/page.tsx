"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-10 pb-8 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4FAFA] text-[#0F9DA1] text-xs font-extrabold uppercase">
          <Mail className="w-3.5 h-3.5" /> Contact
        </span>
        <h1 className="font-display text-4xl font-bold">Say hello to ArcadeHub</h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Have a game idea, bug report, or collaboration pitch? Drop a note below.
        </p>
      </div>

      <div
        className="rounded-3xl border p-6 sm:p-8"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        {sent ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-12 h-12 mx-auto text-[#1DA178]" />
            <h2 className="font-display text-2xl font-bold">Message received!</h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Thanks {name || "friend"} — we&apos;ve logged your demo submission locally. Connect a backend email endpoint when deploying to production.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1">
              <span className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>Your Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex"
                className="w-full px-4 py-3 rounded-2xl border text-sm outline-none focus:ring-2 focus:ring-[#7765E3]/30"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)", color: "var(--text)" }}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-2xl border text-sm outline-none focus:ring-2 focus:ring-[#7765E3]/30"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)", color: "var(--text)" }}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>Message</span>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what game we should add next..."
                className="w-full px-4 py-3 rounded-2xl border text-sm outline-none focus:ring-2 focus:ring-[#7765E3]/30"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)", color: "var(--text)" }}
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#7765E3] hover:bg-[#6351D1] text-white font-display font-bold shadow-md cursor-pointer"
            >
              <Send className="w-4 h-4" /> Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
