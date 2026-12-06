import { Request, Response } from "express";
import clipService from "../service/clipService";
import { parseClip } from "../libs/clips";
import { sendError, sendSuccess } from "../libs/responseHandler";

class ClipController {
  async find(req: Request, res: Response) {
    try {
      const url = req.query.url as string;

      const clip = parseClip(url);
      if (!clip) {
        return sendError(res, "Pega un clip de Medal, Twitch o YouTube!", 400);
      }

      const image = await clipService.find(clip);
      if (!image) {
        return sendError(res, "No encontramos ese clip. ¿Ya se subió?", 404);
      }

      return sendSuccess(res, { ...clip, image });
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new ClipController();
