import Comment from "../models/Comment.js";
import User from "../models/User.js";
import { generateSummary } from "../services/summaryService.js";

const mapComment = (comment, currentUserId = null) => {
  const upvotedBy = (comment.upvotedBy || []).map((id) => id.toString());

  return {
    _id: comment._id,
    locationId: comment.locationId,
    userId: comment.user?._id || comment.user,
    username: comment.user?.username || "Unknown",
    text: comment.text,
    upvotes: comment.upvotes,
    upvotedBy,
    hasUpvoted: currentUserId ? upvotedBy.includes(currentUserId.toString()) : false,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  };
};

// Create Comment
export const createComment = async (req, res) => {
  try {
    const locationId = req.body.locationId?.trim();
    const userId = req.body.userId?.trim();
    const text = req.body.text?.trim();

    if (!locationId || !userId || !text) {
      return res.status(400).json({ message: "locationId, userId and text are required" });
    }

    if (text.length > 800) {
      return res.status(400).json({ message: "Comment cannot exceed 800 characters" });
    }

    const user = await User.findById(userId).select("_id");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const createdComment = await Comment.create({
      locationId,
      user: userId,
      text,
    });
    const comment = await Comment.findById(createdComment._id).populate("user", "username");

    res.status(201).json(mapComment(comment, userId));
  } catch (error) {
    console.error("createComment error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Comments
export const getComments = async (req, res) => {
  try {
    const locationId = req.params.locationId?.trim();
    const viewerId = req.query.viewerId?.trim() || null;

    if (!locationId) {
      return res.status(400).json({ message: "locationId is required" });
    }

    const comments = await Comment.find({ locationId })
      .populate("user", "username")
      .sort({ upvotes: -1, createdAt: -1 });

    res.json(comments.map((comment) => mapComment(comment, viewerId)));
  } catch (error) {
    console.error("getComments error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// Toggle Upvote
export const upvoteComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const userId = req.body.userId?.trim();

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    const user = await User.findById(userId).select("_id");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existing = await Comment.findById(commentId).select("upvotedBy");
    if (!existing) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const hasUpvoted = existing.upvotedBy.some((id) => id.toString() === userId);

    const update = hasUpvoted
      ? { $pull: { upvotedBy: userId }, $inc: { upvotes: -1 } }
      : { $addToSet: { upvotedBy: userId }, $inc: { upvotes: 1 } };

    await Comment.findByIdAndUpdate(commentId, update);

    const updated = await Comment.findById(commentId).populate("user", "username");
    if (!updated) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (updated.upvotes < 0) {
      updated.upvotes = 0;
      await updated.save();
    }

    res.json({
      action: hasUpvoted ? "removed" : "added",
      comment: mapComment(updated, userId),
    });
  } catch (error) {
    console.error("upvoteComment error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// Comment Summary
export const getCommentSummary = async (req, res) => {
  try {
    const locationId = req.params.locationId?.trim();

    if (!locationId) {
      return res.status(400).json({ message: "locationId is required" });
    }

    const comments = await Comment.find({ locationId }).populate("user", "username");
    const summary = generateSummary(comments);

    res.json(summary);
  } catch (error) {
    console.error("getCommentSummary error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};
