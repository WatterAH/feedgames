export interface RiotAuth {
  puuid: string;
  gameName: string | null;
  tagLine: string | null;
}

export interface Stats {
  score: number;
  kills: number;
  deaths: number;
  assists: number;
}

export interface MatchShowCase {
  results: string;
  mapId: string;
  queueId: "Competitivo" | "Normal" | "Swiftplay";
  characterId: string;
  playerStats: Stats;
  kda: number;
  killsPerRound: number;
  scorePerRound: string;
  damagePerRound: number;
  hsPercentage: string;
  economyRatio: number;
}

export interface Match extends MatchShowCase {
  matchId: string;
}

export interface ValorantMap {
  mapName: string;
  mapIcon: string | null;
}

export interface ValorantAgent {
  agentName: string;
  agentImg: string | null;
}

export interface ValorantAssets {
  maps: Record<string, ValorantMap>;
  agents: Record<string, ValorantAgent>;
}
