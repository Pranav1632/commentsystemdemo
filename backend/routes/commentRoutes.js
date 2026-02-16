import express from "express";
import {
  createComment,
  getComments,
  getCommentSummary,
  upvoteComment,
} from "../controllers/commentController.js";

const router = express.Router();

router.post("/", createComment);
router.get("/summary/:locationId", getCommentSummary);
router.get("/:locationId", getComments);
router.patch("/:id/upvote", upvoteComment);

export default router;
