import { useCallback, useEffect, useState } from "react";
import { fetchComments } from "../services/commentApi";
import CommentCard from "./CommentCard";

export default function CommentList({ locationId, refreshKey, currentUser, onVoteChanged }) {
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComments = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetchComments(locationId, currentUser?._id);
      setComments(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load comments.");
    } finally {
      setIsLoading(false);
    }
  }, [locationId, currentUser?._id]);

  useEffect(() => {
    loadComments();
  }, [loadComments, refreshKey]);

  if (isLoading) {
    return <p className="list-state">Loading comments...</p>;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (comments.length === 0) {
    return <p className="list-state">No comments yet. Start the discussion.</p>;
  }

  return (
    <div className="comment-list">
      {comments.map((c) => (
        <CommentCard
          key={c._id}
          comment={c}
          currentUser={currentUser}
          onVoteChanged={onVoteChanged}
        />
      ))}
    </div>
  );
}
