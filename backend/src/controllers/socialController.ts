import shortUUID from "short-uuid";
import alertService from "../service/alertService";
import postService from "../service/postService";
import pushService from "../service/pushService";
import socialService from "../service/socialService";
import { Request, Response } from "express";
import { sendError, sendSuccess } from "../libs/responseHandler";
import { buildFollow } from "../libs/notifications";
import { isOpen } from "../libs/polls";
import { getContent, processPoll } from "../libs/server";

const translator = shortUUID();

class InteractionController {
  async interact(req: Request, res: Response) {
    try {
      const type = req.params.type as "liked" | "saved";
      const postId = req.body.postId;
      const id_user: string = res.locals.userId;

      const id_post = translator.toUUID(postId);

      const post = await postService.find(id_post);
      if (post.error) return sendError(res, post.error.message, 400);
      if (!post.data) return sendError(res, "Not found", 404);

      await socialService.uninteract(id_user, id_post, type);
      await socialService.interact(id_user, id_post, type);

      if (type == "liked") {
        if (post.data.user_id !== id_user) {
          await alertService.create({
            post_id: id_post,
            actor_id: id_user,
            type: "like",
            receiver_id: post.data.user_id,
          });
        }
      }

      return sendSuccess(res, "OK");
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async uninteract(req: Request, res: Response) {
    try {
      const type = req.params.type as "liked" | "saved";
      const postId = req.body.postId;
      const id_user: string = res.locals.userId;

      const id_post = translator.toUUID(postId);

      await socialService.uninteract(id_user, id_post, type);

      return sendSuccess(res, "OK");
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async vote(req: Request, res: Response) {
    try {
      const { postId, option } = req.body;
      const id_user: string = res.locals.userId;

      const id_post = translator.toUUID(postId);

      const post = await postService.find(id_post);
      if (post.error) return sendError(res, post.error.message, 400);
      if (!post.data) return sendError(res, "Not found", 404);

      const { type, data: poll } = getContent(post.data);
      if (type !== "poll") return sendError(res, "Not a poll", 400);
      if (!isOpen(poll)) return sendError(res, "Esta encuesta ya terminó", 403);

      const isOption = Number.isInteger(option) && option in poll.options;
      if (!isOption) return sendError(res, "Invalid option", 400);

      if (await socialService.vote(id_user, id_post, option)) {
        const others = post.data.votes.filter(
          (vote) => vote.id_user !== id_user,
        );
        const votes = [...others, { id_user, option }];

        return sendSuccess(res, processPoll(poll, votes, id_user));
      }

      return sendError(res, "No se pudo guardar tu voto", 400);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async follow(req: Request, res: Response) {
    try {
      const { followedId } = req.body;
      const follower: string = res.locals.userId;

      const followed = translator.toUUID(followedId);

      await socialService.unfollow(follower, followed);

      if (await socialService.follow(follower, followed)) {
        const alert = await alertService.create({
          post_id: null,
          actor_id: follower,
          type: "follow",
          receiver_id: followed,
        });

        if (alert.data) pushService.send([followed], buildFollow(alert.data));

        return sendSuccess(res, true);
      }

      return sendError(res, "Failed to follow", 400);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async unfollow(req: Request, res: Response) {
    try {
      const { followedId } = req.body;
      const id_follower: string = res.locals.userId;

      const id_followed = translator.toUUID(followedId);

      if (await socialService.unfollow(id_follower, id_followed)) {
        return sendSuccess(res, true);
      }

      return sendError(res, "Failed to unfollow", 400);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new InteractionController();
