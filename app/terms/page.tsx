export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-8 space-y-6">
      <h1 className="font-display text-4xl font-bold">Terms &amp; Conditions</h1>
      <div className="rounded-3xl border p-6 sm:p-8 space-y-4 text-sm leading-relaxed" style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--text-muted)" }}>
        <p>
          All original games, illustrations, and user interface elements on ArcadeHub are provided for personal, non-commercial browser entertainment.
        </p>
        <p>
          Please play fairly and avoid attempting to disrupt service availability or abuse future leaderboard APIs. Features marked as demo placeholders (such as local authentication) are intended for evaluation until cloud services are connected.
        </p>
        <p>
          ArcadeHub is continuously evolving as new games and worlds are added.
        </p>
      </div>
    </div>
  );
}
