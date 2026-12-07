import { NextFunction, Request, Response } from "express";
import { parseClip } from "../libs/clips";
import { sendError } from "../libs/responseHandler";

const isArt = (data: any) => {
  const { gridSize, cells } = data ?? {};
  if (!Number.isInteger(gridSize) || gridSize < 2 || gridSize > 28)
    return false;

  return typeof cells === "string" && cells.length === gridSize * gridSize;
};

const isMatch = (data: any) => {
  const { matchId } = data ?? {};
  return typeof matchId === "string" && /^[\w-]+$/.test(matchId);
};

const isClip = (data: any) => {
  const { url } = data ?? {};
  return typeof url === "string" && parseClip(url) !== null;
};

const isMusic = (data: any) => {
  const { id, start, seconds } = data ?? {};
  if (typeof id !== "string" || !/^[\w-]+$/.test(id)) return false;
  if (!Number.isInteger(start) || start < 0) return false;

  return [15, 30].includes(seconds);
};

const isPoll = (data: any) => {
  const { options, days } = data ?? {};
  if (![1, 3, 7].includes(days)) return false;
  if (!Array.isArray(options)) return false;
  if (options.length < 2 || options.length > 4) return false;
  if (options.some((option) => typeof option !== "string")) return false;

  const texts = options.map((option) => option.trim().toLowerCase());
  const isUnique = new Set(texts).size === texts.length;

  return isUnique && texts.every((text) => text && text.length <= 40);
};

class PostValidator {
  post(req: Request, res: Response, next: NextFunction) {
    let { text, content } = req.body;
    content = JSON.parse(content);
    const image = req.file;

    const types = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/jpg",
      "image/heic",
      "image/heif",
      "image/gif",
    ];

    if (!text.trim() && !content) {
      return sendError(res, "Tu post está vacío!", 400);
    }

    if (content?.type === "image" && !image) {
      return sendError(res, "Falta la imagen de tu post!", 400);
    }

    if (content?.type === "valorant" && !isMatch(content.data)) {
      return sendError(res, "Elige una partida válida!", 400);
    }

    if (content?.type === "pixelart" && !isArt(content.data)) {
      return sendError(res, "Tu dibujo no es válido!", 400);
    }

    if (content?.type === "clip" && !isClip(content.data)) {
      return sendError(res, "Pega un clip de Medal, Twitch o YouTube!", 400);
    }

    if (content?.type === "music" && !isMusic(content.data)) {
      return sendError(res, "Elige una canción válida!", 400);
    }

    if (content?.type === "poll" && !text.trim()) {
      return sendError(res, "Escribe la pregunta de tu encuesta!", 400);
    }

    if (content?.type === "poll" && !isPoll(content.data)) {
      return sendError(res, "Tu encuesta no es válida!", 400);
    }

    if (image) {
      const maxSize = 5 * 1024 * 1024; // 5 MB;

      if (!types.includes(image.mimetype)) {
        return sendError(res, "Formato de imagen no válido!", 400);
      }

      if (image.size > maxSize) {
        return sendError(res, "Tu imagen demasiado grande!", 400);
      }
    }

    next();
  }

  put(req: Request, res: Response, next: NextFunction) {
    let { text } = req.body;

    if (!text.trim()) {
      return sendError(res, "El post no puede estar vacío", 400);
    }

    next();
  }
}

export default new PostValidator();
