import ValService from "../service/valService";
import userService from "../service/userService";
import { User } from "../interfaces/User";

export const syncRiotId = async (user: User) => {
  const riotId = user.riotId;
  if (!riotId?.puuid) return;

  const account = await new ValService().account(riotId.puuid);
  if (!account) return;

  const { gameName, tagLine } = account;
  const renamed = gameName !== riotId.gameName || tagLine !== riotId.tagLine;
  if (!renamed) return;

  await userService.update(user.id, {
    riotId: { ...riotId, gameName, tagLine },
  });
};
