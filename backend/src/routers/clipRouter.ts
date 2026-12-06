import { Router } from "express";
import clipController from "../controllers/clipController";
import authValidator from "../validator/authValidator";

const clipRouter = Router();

clipRouter.use(authValidator.required);

clipRouter.get("/", clipController.find);

export default clipRouter;
