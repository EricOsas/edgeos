import { notFound } from "next/navigation";
import { StrategyDetailWorkspace } from "@/components/StrategyDetailWorkspace";
import { getFamilyForStrategy, getStrategy } from "@/lib/edgeos-data";
import {
  computeDrawdownEpisodes,
  getDailyNormalizedSeries,
  getStrategyProfile,
  getTradesForStrategy,
  runBlockBootstrapMonteCarlo,
} from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function StrategyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const strategyId = decodeURIComponent(id);
  const strategy = getStrategy(strategyId);
  if (!strategy) notFound();

  const family = getFamilyForStrategy(strategyId);
  const profile = getStrategyProfile(strategyId);
  const daily = getDailyNormalizedSeries(strategyId);
  const episodes = computeDrawdownEpisodes(strategyId);
  const mc = runBlockBootstrapMonteCarlo(strategyId, {
    seed: 20261221,
    paths: 750,
    ruinBarrierR: 15,
  });
  const allTrades = getTradesForStrategy(strategyId);
  const recentTrades = [...allTrades].reverse().slice(0, 25);

  return (
    <StrategyDetailWorkspace
      strategy={strategy}
      family={family}
      profile={profile}
      initialDaily={daily}
      initialEpisodes={episodes}
      initialMc={mc}
      initialTrades={recentTrades}
      initialTotalTrades={allTrades.length}
    />
  );
}
