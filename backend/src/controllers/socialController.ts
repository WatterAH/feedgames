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
import { ReportReason } from "../interfaces/Report";

const translator = shortUUID();

const blockedMessage = "No puedes interactuar con esta cuenta";

const reportReasons: ReportReason[] = ["spam", "harassment", "nsfw", "other"];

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

      if (type === "liked") {
        const author = post.data.user_id;
        if (await socialService.isBlocked(id_user, [author])) {
          return sendError(res, blockedMessage, 403);
        }
      }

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

      if (await socialService.isBlocked(follower, [followed])) {
        return sendError(res, blockedMessage, 403);
      }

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

  async block(req: Request, res: Response) {
    try {
      const { userId } = req.body;
      const blocker: string = res.locals.userId;

      const blocked = translator.toUUID(userId);
      if (blocked === blocker) {
        return sendError(res, "No puedes bloquearte a ti mismo", 400);
      }

      if (!(await socialService.block(blocker, blocked))) {
        return sendError(res, "No se pudo bloquear la cuenta", 400);
      }

      await Promise.all([
        socialService.unfollow(blocker, blocked),
        socialService.unfollow(blocked, blocker),
      ]);

      return sendSuccess(res, true);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async unblock(req: Request, res: Response) {
    try {
      const { userId } = req.body;
      const blocker: string = res.locals.userId;

      const blocked = translator.toUUID(userId);

      if (await socialService.unblock(blocker, blocked)) {
        return sendSuccess(res, true);
      }

      return sendError(res, "No se pudo desbloquear la cuenta", 400);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  async report(req: Request, res: Response) {
    try {
      const { userId, postId, reason } = req.body;
      const reporter_id: string = res.locals.userId;

      if (!reportReasons.includes(reason)) {
        return sendError(res, "Invalid reason", 400);
      }

      let user_id = userId ? translator.toUUID(userId) : "";
      let post_id = null;

      if (postId) {
        post_id = translator.toUUID(postId);

        const post = await postService.find(post_id);
        if (post.error) return sendError(res, post.error.message, 400);
        if (!post.data) return sendError(res, "Not found", 404);

        user_id = post.data.user_id;
      }

      if (!user_id) return sendError(res, "Invalid target", 400);
      if (user_id === reporter_id) {
        return sendError(res, "No puedes reportarte a ti mismo", 400);
      }

      const report = { reporter_id, user_id, post_id, reason };

      if (await socialService.report(report)) {
        return sendSuccess(res, true);
      }

      return sendError(res, "No se pudo enviar el reporte", 400);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}

export default new InteractionController();
