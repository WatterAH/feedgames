import { Router } from "express";
import userController from "../controllers/userController";
import multer from "multer";
import authValidator from "../validator/authValidator";
import userValidator from "../validator/userValidator";

const userRouter = Router();

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

userRouter.get("/:id", userController.getProfileById);
userRouter.post("/", userValidator.post, userController.createProfile);
userRouter.put(
  "/:id",
  authValidator.required,
  upload.single("image"),
  userValidator.put,
  userController.updateProfile,
);
userRouter.delete("/", authValidator.required, userController.deactivate);
userRouter.post("/auth", userController.auth);
userRouter.post("/refresh/:token", userController.checkToken);

export default userRouter;
