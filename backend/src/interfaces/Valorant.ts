export interface Stats {
  score: number;
  kills: number;
  deaths: number;
  assists: number;
  abilityCasts: {
    grenadeCasts: number;
    ability1Casts: number;
    ability2Casts: number;
    ultimateCasts: number;
  };
}

export interface PlayerStats {
  puuid: string;
  damage: {
    damage: number;
    legshots: number;
    bodyshots: number;
    headshots: number;
  }[];
  economy: { spent: number };
}

export interface Player {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export type queueId =
  "ggteam" | "competitive" | "unrated" | "swiftplay" | "spikerush" | "";

export interface PlayerInGame {
  puuid: string;
  teamId: "Blue" | "Red";
  characterId: string;
  stats: Stats;
}

export interface Round {
  roundNum: number;
  playerStats: PlayerStats[];
}

export interface Match {
  matchInfo: {
    matchId: string;
    queueId: queueId;
    mapId: string;
  };
  players: PlayerInGame[];
  teams: [
    { teamId: "Blue" | "Red"; won: boolean; roundsWon: number },
    { teamId: "Blue" | "Red"; won: boolean; roundsWon: number },
  ];
  roundResults: Round[];
}

export type Region = "ap" | "br" | "eu" | "kr" | "latam" | "na";

export interface MatchShowCase {
  matchId: string;
  results: string;
  mapId: string;
  queueId: "Competitivo" | "Normal" | "Swiftplay";
  characterId: string;
  playerStats: Pick<Stats, "score" | "kills" | "deaths" | "assists">;
  kda: number;
  killsPerRound: number;
  scorePerRound: string;
  damagePerRound: number;
  hsPercentage: string;
  economyRatio: number;
}
