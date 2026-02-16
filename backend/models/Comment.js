import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    locationId: {
      type: String,
      required: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 800,
    },
    upvotes: {
      type: Number,
      default: 0,
    },
    upvotedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

commentSchema.index({ locationId: 1, createdAt: -1 });
commentSchema.index({ locationId: 1, upvotes: -1 });

export default mongoose.model("Comment", commentSchema);
