import { Router } from "express";
import inboxController from "../controllers/inboxController";
import authValidator from "../validator/authValidator";

const inboxRouter = Router();

inboxRouter.use(authValidator.required);

inboxRouter.get("/list/:id", inboxController.list);
inboxRouter.post("/create", inboxController.create);
inboxRouter.get("/:id", inboxController.find);

export default inboxRouter;
