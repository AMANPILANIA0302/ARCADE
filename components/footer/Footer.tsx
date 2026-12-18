"use client";

import React from "react";
import Link from "next/link";
import { Github, Globe, Mail, Twitter, Youtube } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { CATEGORIES, GAMES } from "@/lib/games";
import { useApp } from "@/components/providers/AppProvider";
import { t } from "@/lib/i18n";

export function Footer() {
  const { settings } = useApp();
  const dict = t(settings.language);

  return (
    <footer
      className="mt-16 border-t transition-colors"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex">
              <Logo size={40} />
            </Link>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              One retro-modern gaming hub, six distinct worlds, and{" "}
              <strong style={{ color: "var(--text)" }}>{GAMES.length}</strong>{" "}
              instant browser games with zero downloads required.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {[
                { href: "https://github.com", label: "GitHub", Icon: Github },
                { href: "https://twitter.com", label: "X / Twitter", Icon: Twitter },
                { href: "https://youtube.com", label: "YouTube", Icon: Youtube },
                { href: "/contact", label: "Contact", Icon: Mail },
              ].map(({ href, label, Icon }) => {
                const isInternal = href.startsWith("/");
                const cls =
                  "w-9 h-9 rounded-xl border flex items-center justify-center transition hover:border-[#7765E3] hover:text-[#7765E3]";
                return isInternal ? (
                  <Link
                    key={label}
                    href={href}
                    aria-label={label}
                    className={cls}
                    style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                  >
                    <Icon className="w-4 h-4" />
                  </Link>
                ) : (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className={cls}
                    style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Gaming Worlds */}
          <div>
            <h3 className="font-display font-bold text-sm mb-3.5" style={{ color: "var(--text)" }}>
              Gaming Worlds
            </h3>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="inline-flex items-center gap-2 transition hover:text-[#7765E3]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: cat.accent }}
                    />
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="font-display font-bold text-sm mb-3.5" style={{ color: "var(--text)" }}>
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-[#7765E3] transition" style={{ color: "var(--text-muted)" }}>
                  {dict.navHome}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-[#7765E3] transition" style={{ color: "var(--text-muted)" }}>
                  All Games
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-[#7765E3] transition" style={{ color: "var(--text-muted)" }}>
                  Player Profile & Stats
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-[#7765E3] transition" style={{ color: "var(--text-muted)" }}>
                  {dict.navSettings}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h3 className="font-display font-bold text-sm mb-3.5" style={{ color: "var(--text)" }}>
              ArcadeHub Info
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-[#7765E3] transition" style={{ color: "var(--text-muted)" }}>
                  {dict.footerAbout}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#7765E3] transition" style={{ color: "var(--text-muted)" }}>
                  {dict.footerContact}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#7765E3] transition" style={{ color: "var(--text-muted)" }}>
                  {dict.footerPrivacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#7765E3] transition" style={{ color: "var(--text-muted)" }}>
                  {dict.footerTerms}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{ borderColor: "var(--border)", color: "var(--text-soft)" }}
        >
          <p>© {new Date().getFullYear()} ArcadeHub. Crafted for instant browser fun.</p>
          <p className="inline-flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            Built with Next.js · TypeScript · HTML5 Canvas · Expanding toward 100+ games
          </p>
        </div>
      </div>
    </footer>
  );
}
