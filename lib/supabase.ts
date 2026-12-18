/**
 * Future-ready Supabase integration scaffold for ArcadeHub.
 *
 * When ready to migrate from LocalStorage to Supabase:
 * 1. Install `@supabase/supabase-js`
 * 2. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local
 * 3. Create tables: profiles, game_scores, favorites, play_history, user_settings
 * 4. Swap the LocalStorage adapter calls in lib/storage.ts with Supabase queries.
 */

export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  enabled: Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ),
};

export interface CloudSyncStatus {
  mode: "local" | "supabase";
  connected: boolean;
  description: string;
}

export function getCloudSyncStatus(): CloudSyncStatus {
  if (supabaseConfig.enabled) {
    return {
      mode: "supabase",
      connected: true,
      description: "Cloud sync configured via Supabase environment variables.",
    };
  }
  return {
    mode: "local",
    connected: false,
    description:
      "Using browser LocalStorage. Connect Supabase later for cloud saves and global leaderboards.",
  };
}
