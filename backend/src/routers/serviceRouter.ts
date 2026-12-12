import { Router } from "express";
import serviceController from "../controllers/serviceController";
import authValidator from "../validator/authValidator";

const serviceRouter = Router();

serviceRouter.post("/token", serviceController.getToken);
serviceRouter.post("/resetPassword", serviceController.resetPassword);
serviceRouter.post("/purge", authValidator.purge, serviceController.purge);

export default serviceRouter;
