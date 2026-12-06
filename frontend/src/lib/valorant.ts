import { MatchShowCase } from "../interfaces/Valorant";

export const getKDAStats = (stats: MatchShowCase["playerStats"]) => {
  return `${stats.kills}/${stats.deaths}/${stats.assists}`;
};
