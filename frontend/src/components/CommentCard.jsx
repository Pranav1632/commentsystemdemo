import { upvoteComment } from "../services/commentApi";

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "";
  }
};

export default function CommentCard({ comment, currentUser, onVoteChanged }) {
  const handleUpvote = async () => {
    if (!currentUser?._id) return;

    try {
      await upvoteComment(comment._id, { userId: currentUser._id });
      onVoteChanged();
    } catch {
      // Keep card simple; list refresh surfaces backend errors globally.
    }
  };

  return (
    <article className="comment-card">
      <div className="comment-top">
        <h4>{comment.username || "Unknown"}</h4>
        <time>{formatDate(comment.createdAt)}</time>
      </div>
      <p>{comment.text}</p>
      <button
        onClick={handleUpvote}
        className={comment.hasUpvoted ? "upvote-btn active" : "upvote-btn"}
        disabled={!currentUser}
      >
        Like {comment.upvotes}
      </button>
    </article>
  );
}
