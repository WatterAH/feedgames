import { Router } from "express";
import inboxController from "../controllers/inboxController";
import authValidator from "../validator/authValidator";

const messageRouter = Router();

messageRouter.use(authValidator.required);

messageRouter.get("/:id", inboxController.messages);
messageRouter.post("/", inboxController.send);
messageRouter.get("/hasUnread/:id", inboxController.hasUnread);
messageRouter.post("/markAsRead", inboxController.markAsRead);

export default messageRouter;
