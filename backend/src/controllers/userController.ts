import files from "../libs/files";
import shortUUID from "short-uuid";
import bcryptjs from "bcryptjs";
import userService from "../service/userService";
import socialService from "../service/socialService";
import { User } from "../interfaces/User";
import { processUser } from "../libs/server";
import { Request, Response } from "express";
import { sendError, sendSuccess } from "../libs/responseHandler";
import { createAccessToken, validateToken } from "../libs/token";

const translator = shortUUID();

class UserController {
  async getProfileById(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const userId: string = res.locals.userId;

      const profileId = translator.toUUID(id);

      const blocked = await socialService.blocked(userId);

      const query = await userService.find(profileId, "id");
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const result = processUser(query.data, userId, blocked);
      return sendSuccess(res, result);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async createProfile(req: Request, res: Response) {
    try {
      const { name, username, email, password } = req.body;
      const hash = await bcryptjs.hash(password, 10);

      const data = { name, username, email, password: hash };
      const user = await userService.create(data);
      if (user.error) return sendError(res, user.error.message, 500);
      if (!user.data) return sendError(res, "Error al crear perfil", 500);

      const result = processUser(user.data, user.data.id);

      const token = await createAccessToken({ id: result.id });
      return sendSuccess(res, { user: result, token });
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async updateProfile(req: Request, res: Response) {
    try {
      const { name, username, bio, theme } = JSON.parse(req.body.data);
      const image = req.file;
      const userId: string = res.locals.userId;

      const data: Partial<User> = { name, username, bio, theme };
      if (!bio.trim()) data.bio = "Sin descripción";

      const pfpname = await files.updateProfilePicture(image, userId);
      if (pfpname) data.pfp = pfpname;

      const user = await userService.update(userId, data);
      if (user.error) return sendError(res, user.error.message, 500);
      if (!user.data) return sendError(res, "Error al actualizar perfil", 500);

      const result = processUser(user.data, userId);
      return sendSuccess(res, result);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async auth(req: Request, res: Response) {
    try {
      const { username, password } = req.body;

      const query = await userService.find(username, "username");
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const { data } = query;

      const validPassword = await bcryptjs.compare(password, data.password);

      if (!validPassword) {
        return sendError(res, "Verifica tus credenciales", 401);
      }

      const result = processUser(data, data.id);
      const token = await createAccessToken({ id: result.id });
      return sendSuccess(res, { user: result, token });
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async checkToken(req: Request, res: Response) {
    try {
      const token = req.params.token;
      const data = await validateToken(token);
      if (!data?.id) return sendError(res, "Unauthorized", 401);

      const userId = translator.toUUID(data.id);

      const user = await userService.find(userId, "id");
      if (user.error) return sendError(res, user.error.message, 400);
      if (!user.data) return sendError(res, "Not found", 404);

      const result = processUser(user.data, userId);

      return sendSuccess(res, { user: result, token });
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new UserController();
