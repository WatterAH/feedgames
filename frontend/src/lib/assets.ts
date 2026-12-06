import assetsRouter from "@/routes/assets";
import { unstable_cache } from "next/cache";
import { defaultAgents } from "@/constants/agentnames";
import { defaultMaps } from "@/constants/mapnames";
import { ValorantAssets } from "@/interfaces/Valorant";

const ONE_DAY = 24 * 60 * 60;

const loadAssets = unstable_cache(
  async (): Promise<ValorantAssets> => {
    const [maps, agents] = await Promise.all([
      assetsRouter.maps(),
      assetsRouter.agents(),
    ]);

    return {
      maps: { ...defaultMaps, ...maps },
      agents: { ...defaultAgents, ...agents },
    };
  },
  ["valorant-assets"],
  { revalidate: ONE_DAY },
);

export const getValorantAssets = async (): Promise<ValorantAssets> => {
  try {
    return await loadAssets();
  } catch (_error) {
    return { maps: defaultMaps, agents: defaultAgents };
  }
};
