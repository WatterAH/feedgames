import { Router } from "express";
import pushController from "../controllers/pushController";
import authValidator from "../validator/authValidator";
import pushValidator from "../validator/pushValidator";

const pushRouter = Router();

pushRouter.use(authValidator.required);

pushRouter.get("/", pushController.key);
pushRouter.post("/", pushValidator.post, pushController.save);
pushRouter.delete("/", pushValidator.delete, pushController.delete);

export default pushRouter;
