import postService from "../service/postService";
import { processPost, processUser } from "../libs/server";
import { Request, Response } from "express";
import { sendError, sendSuccess } from "../libs/responseHandler";
import userService from "../service/userService";
import socialService from "../service/socialService";

class SearchController {
  async getPostBySearch(req: Request, res: Response) {
    try {
      const searchTerm = req.query.searchTerm as string;
      const userId: string = res.locals.userId;

      const hidden = await socialService.blocked(userId);

      const query = await postService.search(searchTerm, hidden);
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const posts = query.data.map((post) => processPost(post, userId));
      return sendSuccess(res, posts);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async getTendencyPosts(_req: Request, res: Response) {
    try {
      const userId: string = res.locals.userId;

      const hidden = await socialService.blocked(userId);

      const query = await postService.top(10, hidden);
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const posts = query.data.map((post) => processPost(post, userId));

      return sendSuccess(res, posts);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async getProfileBySearch(req: Request, res: Response) {
    try {
      const searchTerm = req.query.searchTerm as string;
      const userId: string = res.locals.userId;

      const hidden = await socialService.blocked(userId);

      const query = await userService.find(searchTerm, "search");
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const result = query.data
        .filter((user) => !hidden.includes(user.id))
        .map((user) => processUser(user, userId));
      return sendSuccess(res, result);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new SearchController();
