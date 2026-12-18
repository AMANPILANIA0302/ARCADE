export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-8 space-y-6">
      <h1 className="font-display text-4xl font-bold">Privacy Policy</h1>
      <div className="rounded-3xl border p-6 sm:p-8 space-y-4 text-sm leading-relaxed" style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--text-muted)" }}>
        <p>
          ArcadeHub currently operates in local-first browser mode. Your preferences, favorites, play history, and personal best scores are stored solely inside your device&apos;s browser LocalStorage.
        </p>
        <p>
          We do not sell personal data or run invasive third-party ad trackers. You can export or permanently erase all stored data anytime from the Settings page.
        </p>
        <p>
          When cloud accounts and global leaderboards are enabled via Supabase in a future release, this policy will be updated to explain encrypted account syncing and retention controls.
        </p>
      </div>
    </div>
  );
}
