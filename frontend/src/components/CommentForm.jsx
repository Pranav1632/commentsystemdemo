import { useState } from "react";
import { postComment } from "../services/commentApi";

export default function CommentForm({ locationId, currentUser, onCommentCreated }) {
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!currentUser?._id) {
      setError("Please login to post a comment.");
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) {
      setError("Comment text is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      await postComment({
        locationId,
        userId: currentUser._id,
        text: trimmed,
      });

      setText("");
      onCommentCreated();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to post comment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="comment-form"
    >
      <textarea
        placeholder={
          currentUser ? "Write a comment about this location..." : "Login to write a comment"
        }
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={800}
        disabled={!currentUser || isSubmitting}
      />
      <div className="comment-form-footer">
        <span>{text.length}/800</span>
        <button
          type="submit"
          disabled={!currentUser || isSubmitting}
        >
          {isSubmitting ? "Posting..." : "Post Comment"}
        </button>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
    </form>
  );
}
