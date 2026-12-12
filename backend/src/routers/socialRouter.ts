import { Router } from "express";
import socialController from "../controllers/socialController";
import authValidator from "../validator/authValidator";

const interactionRouter = Router();

interactionRouter.use(authValidator.required);

interactionRouter.post("/interact/:type", socialController.interact);
interactionRouter.delete("/unInteract/:type/", socialController.uninteract);
interactionRouter.post("/vote", socialController.vote);
interactionRouter.post("/follow", socialController.follow);
interactionRouter.delete("/unFollow", socialController.unfollow);
interactionRouter.post("/block", socialController.block);
interactionRouter.delete("/unBlock", socialController.unblock);
interactionRouter.post("/report", socialController.report);

export default interactionRouter;
