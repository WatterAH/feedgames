import userService from "../service/userService";
import ValService from "../service/valService";
import { createAccessToken, validateToken } from "../libs/token";
import { Request, Response } from "express";
import { processUser } from "../libs/server";
import { sendError, sendSuccess } from "../libs/responseHandler";

class ValController {
  async auth(_req: Request, res: Response) {
    try {
      const linkId: string = res.locals.userId;
      const valClient = new ValService();

      const state = await createAccessToken({ linkId }, "10m");
      if (!state) return sendError(res, "No se pudo completar", 500);

      const url = valClient.auth(state);
      return sendSuccess(res, url);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async unlink(_req: Request, res: Response) {
    try {
      const userId: string = res.locals.userId;

      const updated = await userService.update(userId, { riotId: null });
      if (updated.error) return sendError(res, updated.error.message, 400);
      if (!updated.data) return sendError(res, "No se pudo completar", 500);

      const user = processUser(updated.data, userId);
      const token = await createAccessToken({ id: user.id });
      return sendSuccess(res, { user, token });
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async callback(req: Request, res: Response) {
    try {
      const clientURL = process.env.CLIENT_URL!;
      const code = req.query.code as string;
      const state = req.query.state as string;

      const data = await validateToken(state);
      if (!data?.linkId) return res.redirect(clientURL + "?error=true");

      const valClient = new ValService();

      const accessToken = await valClient.exchange(code);
      if (!accessToken) return res.redirect(clientURL + "?error=true");

      const riotId = await valClient.identify(accessToken);
      if (!riotId) return res.redirect(clientURL + "?error=true");

      const updated = await userService.update(data.linkId, { riotId });
      if (updated.error) return res.redirect(clientURL);
      if (!updated.data) return res.redirect(clientURL + "?error=true");

      const user = processUser(updated.data, "");

      const token = (await createAccessToken(user)) as string;
      return res.redirect(
        clientURL + "/home" + "?token=" + encodeURIComponent(token),
      );
    } catch (error) {
      const clientURL = process.env.SERVER_URL!;
      return res.redirect(clientURL + "?error=true");
    }
  }

  async list(_req: Request, res: Response) {
    try {
      const userId: string = res.locals.userId;

      const query = await userService.find(userId, "id");
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const puuid = query.data.riotId?.puuid;
      if (!puuid) return sendError(res, "Vincula tu cuenta de Riot", 400);

      const valClient = new ValService();
      const region = await valClient.region(puuid);

      const matchesIds = await valClient.list(puuid, region);
      if (!matchesIds) return sendError(res, "Riot no respondió", 502);

      const promises = matchesIds.map((matchId) =>
        valClient.find(matchId, puuid, region),
      );
      const list = await Promise.all(promises);
      const matches = list.filter((match) => match !== null);

      if (matchesIds.length > 0 && matches.length === 0) {
        return sendError(res, "Riot no respondió", 502);
      }

      return sendSuccess(res, matches);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new ValController();
