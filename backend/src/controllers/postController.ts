import { Request, Response } from "express";
import shortUUID from "short-uuid";
import postService from "../service/postService";
import pushService from "../service/pushService";
import { sendError, sendSuccess } from "../libs/responseHandler";
import { buildContent } from "../libs/content";
import { buildReply } from "../libs/notifications";
import { getContent, processPost, processReply } from "../libs/server";
import files from "../libs/files";
import alertService from "../service/alertService";
import socialService from "../service/socialService";
import userService from "../service/userService";
import { ProfileFilter } from "../interfaces/Post";

const translator = shortUUID();

const filters: ProfileFilter[] = ["posts", "replies", "clip"];

const externalContents: Record<string, string> = {
  valorant: "partida",
  clip: "clip",
  music: "canción",
};

class PostController {
  async getPostById(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const userId: string = res.locals.userId;

      const postId = translator.toUUID(id);

      const deactivated = await userService.deactivated();

      const query = await postService.find(postId);
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const isGone = deactivated.includes(query.data.user_id);
      if (isGone) return sendError(res, "Not found", 404);

      const post = processPost(query.data, userId);

      return sendSuccess(res, post);
    } catch (error: any) {
      return sendError(res, error.message, 400);
    }
  }

  async getPosts(req: Request, res: Response) {
    try {
      const type = req.params.type as "feed" | "saved" | "liked" | "user";
      const rawlimit = req.query.limit as string;
      const rawpage = req.query.page as string;
      const profileId = req.query.request_id as string;
      const filter = (req.query.filter as ProfileFilter) || "posts";
      const userId: string = res.locals.userId;

      const page = parseInt(rawpage, 10);
      const limit = parseInt(rawlimit, 10);

      const hidden = await socialService.hidden(userId);

      let query;

      switch (type) {
        case "feed":
          query = await postService.list(limit, page, hidden);
          break;
        case "user": {
          if (!filters.includes(filter)) {
            return sendError(res, "Invalid filter", 400);
          }

          const author = translator.toUUID(profileId);
          const deactivated = await userService.deactivated();
          if (deactivated.includes(author)) return sendSuccess(res, []);

          query = await postService.from(author, limit, page, filter);
          break;
        }
        case "liked":
        case "saved":
          if (!userId) return sendError(res, "Unauthorized", 401);
          query = await postService.interacted(type, userId, limit, page);
          break;
        default:
          return sendError(res, "Invalid type", 400);
      }

      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const isReplies = type === "user" && filter === "replies";

      const posts = query.data
        .filter((post) => !hidden.includes(post.user_id))
        .map((post) =>
          isReplies
            ? processReply(post, userId, hidden)
            : processPost(post, userId),
        );

      return sendSuccess(res, posts);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async getResponses(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const rawlimit = req.query.limit as string;
      const rawpage = req.query.page as string;
      const userId: string = res.locals.userId;

      const parentId = translator.toUUID(id);
      const limit = parseInt(rawlimit, 10);
      const page = parseInt(rawpage, 10);

      const hidden = await socialService.hidden(userId);

      const query = await postService.replies(parentId, limit, page, hidden);
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const replies = query.data.map((post) => processPost(post, userId));
      return sendSuccess(res, replies);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async createPost(req: Request, res: Response) {
    try {
      let { text, parentId, content: rawContent } = req.body;
      const image = req.file;
      const user_id: string = res.locals.userId;

      parentId = parentId ? translator.toUUID(parentId) : null;
      rawContent = JSON.parse(rawContent);

      const parent = parentId ? await postService.find(parentId) : null;
      if (parent?.error) return sendError(res, parent.error.message, 400);
      if (parent && !parent.data) return sendError(res, "Not found", 404);

      const author = parent?.data?.user_id;
      if (author && (await socialService.isBlocked(user_id, [author]))) {
        return sendError(res, "No puedes responder a esta cuenta", 403);
      }

      const content = await buildContent(rawContent, image, user_id);
      if (!content) {
        const name = externalContents[rawContent.type];
        return sendError(res, `No pudimos cargar tu ${name}`, 502);
      }

      const data = { user_id, text, parentId };
      const post = await postService.create(data);
      if (post.error) return sendError(res, post.error.message, 400);
      if (!post.data) return sendError(res, "Not found", 404);

      if (!(await postService.content(post.data.id, content))) {
        return sendError(res, "No se pudo subir el contenido", 400);
      }

      if (author && author !== user_id) {
        const alert = await alertService.create({
          post_id: post.data.id,
          actor_id: user_id,
          type: "reply",
          receiver_id: author,
        });

        if (alert.data) pushService.send([author], buildReply(alert.data));
      }

      post.data.content = [content];
      const result = processPost(post.data, "");
      return sendSuccess(res, result);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async updatePost(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { text } = req.body;
      const userId: string = res.locals.userId;

      const postId = translator.toUUID(id);

      const query = await postService.find(postId);
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const isOwner = query.data.user_id === userId;
      if (!isOwner) return sendError(res, "Este post no es tuyo", 403);

      const isPoll = getContent(query.data).type === "poll";
      if (isPoll && query.data.votes.length > 0) {
        return sendError(res, "Ya hay votos, no puedes cambiarla", 403);
      }

      if (await postService.update(postId, { text })) {
        return sendSuccess(res, true);
      }
      return sendError(res, "No se pudo actualizar el post", 400);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async deletePost(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const userId: string = res.locals.userId;

      const postId = translator.toUUID(id);

      const query = await postService.find(postId);
      if (query.error) return sendError(res, query.error.message, 400);
      if (!query.data) return sendError(res, "Not found", 404);

      const isOwner = query.data.user_id === userId;
      if (!isOwner) return sendError(res, "Este post no es tuyo", 403);

      const content = getContent(query.data);

      if (content.type === "image") {
        await files.deleteFile(content.data.url, "images");
      }

      if (content.type === "clip" && content.data.image) {
        await files.deleteFile(content.data.image, "images");
      }

      if (await postService.delete(postId)) {
        return sendSuccess(res, true);
      }

      return sendError(res, "No se pudo eliminar el post", 400);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new PostController();
