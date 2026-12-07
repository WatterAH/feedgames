import { Request, Response } from "express";
import pushService from "../service/pushService";
import { sendError, sendSuccess } from "../libs/responseHandler";

class PushController {
  async key(_req: Request, res: Response) {
    const key = process.env.VAPID_PUBLIC_KEY;
    if (!key) return sendError(res, "Las notificaciones no están listas", 503);

    return sendSuccess(res, key);
  }

  async save(req: Request, res: Response) {
    try {
      const { endpoint, keys } = req.body;
      const userId: string = res.locals.userId;

      const { p256dh, auth } = keys;
      const subscription = { endpoint, keys: { p256dh, auth } };

      if (await pushService.save(userId, subscription)) {
        return sendSuccess(res, true);
      }

      return sendError(res, "No se pudieron activar las notificaciones", 400);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { endpoint } = req.body;
      const userId: string = res.locals.userId;

      if (await pushService.delete(userId, endpoint)) {
        return sendSuccess(res, true);
      }

      return sendError(
        res,
        "No se pudieron desactivar las notificaciones",
        400,
      );
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new PushController();
