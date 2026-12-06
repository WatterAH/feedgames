import { Router } from "express";
import valorantController from "../controllers/valorant.controller";
import authValidator from "../validator/authValidator";

const valorantRouter = Router();

valorantRouter.use("/val", authValidator.required);

valorantRouter.get("/val/auth", valorantController.auth);
valorantRouter.delete("/val/unlink/:userId", valorantController.unlink);
valorantRouter.get("/val/list/:puuid", valorantController.list);
valorantRouter.get("/oauth2-callback", valorantController.callback);

export default valorantRouter;
