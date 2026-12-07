import { Request, Response } from "express";
import musicService from "../service/musicService";
import { parseClip } from "../libs/clips";
import { sendError, sendSuccess } from "../libs/responseHandler";

class MusicController {
  async search(req: Request, res: Response) {
    try {
      const rawtext = req.query.text as string;

      const text = rawtext?.trim().slice(0, 200);
      if (!text)
        return sendError(res, "Escribe el nombre de una canción!", 400);

      const isLink = /^https?:\/\//i.test(text);
      if (isLink) {
        const video = parseClip(text);
        if (video?.provider !== "youtube") {
          return sendError(res, "Solo funcionan los enlaces de YouTube!", 400);
        }

        const song = await musicService.find(video.id);
        if (!song) return sendError(res, "No podemos usar ese video", 404);

        return sendSuccess(res, [song]);
      }

      const songs = await musicService.search(text);
      if (!songs) {
        const message =
          "El buscador está descansando. Pega un enlace de YouTube";
        return sendError(res, message, 502);
      }

      return sendSuccess(res, songs);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new MusicController();
