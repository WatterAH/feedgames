import shortUUID from "short-uuid";
import { NextFunction, Request, Response } from "express";
import { sendError } from "../libs/responseHandler";
import { validateToken } from "../libs/token";

const translator = shortUUID();

class AuthValidator {
  async identify(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.replace("Bearer ", "") ?? "";

    const data = await validateToken(token);
    res.locals.userId = data?.id ? translator.toUUID(data.id) : "";

    next();
  }

  required(_req: Request, res: Response, next: NextFunction) {
    if (!res.locals.userId) {
      return sendError(res, "Inicia sesión para continuar", 401);
    }

    next();
  }

  bot(req: Request, res: Response, next: NextFunction) {
    const key = process.env.BOTS_KEY;

    if (!key || req.headers["x-bots-key"] !== key) {
      return sendError(res, "Unauthorized", 401);
    }

    next();
  }

  purge(req: Request, res: Response, next: NextFunction) {
    const key = process.env.PURGE_KEY;

    if (!key || req.headers["x-purge-key"] !== key) {
      return sendError(res, "Unauthorized", 401);
    }

    next();
  }
}

export default new AuthValidator();
