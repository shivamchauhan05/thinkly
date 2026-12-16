import express from "express";
import { adminRequired, internRequired } from "../middleware/auth.js";
import {
  createPost, deletePost, getManagedPost, getPublishedPost, listManagedPosts, listPublishedPosts, updatePost,
} from "../controllers/posts.js";

const router = express.Router();

router.get("/", listPublishedPosts);
router.get("/admin", adminRequired, listManagedPosts);
router.get("/admin/:id", adminRequired, getManagedPost);
router.get("/intern/owned", internRequired, listManagedPosts);
router.get("/intern/owned/:id", internRequired, getManagedPost);
router.post("/intern/owned", internRequired, createPost);
router.put("/intern/owned/:id", internRequired, updatePost);
router.get("/:slug", getPublishedPost);
router.post("/", adminRequired, createPost);
router.put("/:id", adminRequired, updatePost);
router.delete("/:id", adminRequired, deletePost);

export default router;
