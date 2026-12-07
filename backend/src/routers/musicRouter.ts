import { Router } from "express";
import musicController from "../controllers/musicController";
import authValidator from "../validator/authValidator";

const musicRouter = Router();

musicRouter.use(authValidator.required);

musicRouter.get("/", musicController.search);

export default musicRouter;
