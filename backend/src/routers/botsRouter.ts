import { Router } from "express";
import botsController from "../controllers/botsController";
import authValidator from "../validator/authValidator";

const botsRouter = Router();

botsRouter.use(authValidator.bot);

botsRouter.get("/test", botsController.test);
botsRouter.post("/post", botsController.post);

export default botsRouter;
