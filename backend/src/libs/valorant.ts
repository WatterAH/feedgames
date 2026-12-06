import {
  Match,
  MatchShowCase,
  PlayerStats,
  queueId,
} from "../interfaces/Valorant";

const queues: Partial<Record<queueId, MatchShowCase["queueId"]>> = {
  competitive: "Competitivo",
  unrated: "Normal",
  swiftplay: "Swiftplay",
};

export const isShareable = (queue: queueId) => queue in queues;

const round = (value: number) => parseFloat(value.toFixed(1));

const getHsPercentage = (damage: PlayerStats["damage"]) => {
  const headshots = damage.reduce((acc, cur) => acc + cur.headshots, 0);
  const shots = damage.reduce(
    (acc, cur) => acc + cur.headshots + cur.bodyshots + cur.legshots,
    0,
  );

  if (shots === 0) return "0";
  return ((headshots / shots) * 100).toFixed(0);
};

const getEconomyRatio = (killsPerRound: number, spentPerRound: number) => {
  if (spentPerRound === 0) return 0;
  return round((killsPerRound / spentPerRound) * 1000);
};

export const processMatch = (
  match: Match,
  puuid: string,
): MatchShowCase | null => {
  const { matchInfo, players, teams, roundResults } = match;
  const { matchId, mapId } = matchInfo;

  const queue = queues[matchInfo.queueId];
  const player = players.find((player) => player.puuid === puuid);
  const rounds = roundResults.length;
  if (!queue || !player || rounds === 0) return null;

  const { characterId, teamId, stats } = player;
  const { score, kills, deaths, assists } = stats;
  const myTeam = teams.find((team) => team.teamId === teamId);
  const enemyTeam = teams.find((team) => team.teamId !== teamId);

  const myRounds = roundResults.flatMap((round) =>
    round.playerStats.filter((stats) => stats.puuid === puuid),
  );
  const shots = myRounds.flatMap((round) => round.damage);
  const damage = shots.reduce((acc, cur) => acc + cur.damage, 0);
  const spent = myRounds.reduce((acc, cur) => acc + cur.economy.spent, 0);
  const killsPerRound = round(kills / rounds);

  return {
    matchId,
    mapId,
    characterId,
    queueId: queue,
    results: `${myTeam?.roundsWon}-${enemyTeam?.roundsWon}`,
    playerStats: { score, kills, deaths, assists },
    kda: round((kills + assists) / Math.max(deaths, 1)),
    scorePerRound: (score / rounds).toFixed(0),
    killsPerRound,
    damagePerRound: round(damage / rounds),
    hsPercentage: getHsPercentage(shots),
    economyRatio: getEconomyRatio(killsPerRound, spent / rounds),
  };
};
