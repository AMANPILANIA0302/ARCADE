import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  GAMES,
  getCategoryBySlug,
  getGameBySlug,
  getRelatedGames,
} from "@/lib/games";
import { GamePlayerClient } from "@/components/game-player/GamePlayerClient";

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) return { title: "Game Not Found — ArcadeHub" };
  return {
    title: `${game.title} — Play Free on ArcadeHub`,
    description: game.description,
  };
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) notFound();

  const category = getCategoryBySlug(game.category);
  if (!category) notFound();

  const related = getRelatedGames(game, 4);

  return <GamePlayerClient game={game} category={category} related={related} />;
}
