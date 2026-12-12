import userService from "../service/userService";
import files from "../libs/files";
import { ExpiredUser } from "../interfaces/User";
import { getImages } from "../libs/server";
import bcryptjs from "bcryptjs";
import { Request, Response } from "express";
import { sendError, sendSuccess } from "../libs/responseHandler";
import { createAccessToken, validateToken } from "../libs/token";

const purgeUser = async (user: ExpiredUser) => {
  const images = getImages(user);

  await Promise.all(images.map((name) => files.deleteFile(name, "images")));
  if (user.pfp) await files.deleteFile(user.pfp, "pfp");

  return userService.delete(user.id);
};

class ServiceController {
  async purge(_req: Request, res: Response) {
    try {
      const query = await userService.expired();
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const results = await Promise.all(query.data.map(purgeUser));
      const purged = results.filter(Boolean).length;

      return sendSuccess(res, { purged, failed: results.length - purged });
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async getToken(req: Request, res: Response) {
    try {
      const { email } = req.body;
      const query = await userService.find(email, "email");
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const token = await createAccessToken({ userId: query.data.id }, "15m");
      await userService.sendMail(token, email);

      return sendSuccess(res, true);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const { password, token } = req.body;

      const data = await validateToken(token);
      if (!data?.userId) return sendError(res, "El token no es valido", 401);

      const hash = await bcryptjs.hash(password, 10);

      const user = await userService.update(data.userId, {
        password: hash,
      });
      if (user.error) return sendError(res, user.error.message, 400);
      if (!user.data) return sendError(res, "No se pudo completar", 500);

      return sendSuccess(res, true);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new ServiceController();
