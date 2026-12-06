import { Router } from "express";
import postController from "../controllers/postController";
import multer from "multer";
import authValidator from "../validator/authValidator";
import postValidator from "../validator/postValidator";

const postRouter = Router();

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

postRouter.get("/list/:type", postController.getPosts);
postRouter.get("/:id", postController.getPostById);
postRouter.get("/replies/:id", postController.getResponses);
postRouter.put(
  "/:id",
  authValidator.required,
  postValidator.put,
  postController.updatePost,
);
postRouter.post(
  "/",
  authValidator.required,
  upload.single("image"),
  postValidator.post,
  postController.createPost,
);
postRouter.delete("/:id", authValidator.required, postController.deletePost);

export default postRouter;
