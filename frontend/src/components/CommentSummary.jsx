import { useEffect, useState } from "react";
import { fetchCommentSummary } from "../services/commentApi";

export default function CommentSummary({ locationId, refreshKey }) {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSummary = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetchCommentSummary(locationId);
        setSummary(response.data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to load summary.");
      } finally {
        setIsLoading(false);
      }
    };

    loadSummary();
  }, [locationId, refreshKey]);

  if (isLoading) {
    return <p className="list-state">Loading summary...</p>;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (!summary) {
    return null;
  }

  return (
    <section className="summary-card">
      <h3>Community Summary</h3>
      <p>{summary.text}</p>

      <div className="summary-stats">
        <span>Comments: {summary.totals.comments}</span>
        <span>Users: {summary.totals.uniqueUsers}</span>
        <span>Upvotes: {summary.totals.upvotes}</span>
      </div>

      {summary.topKeywords?.length ? (
        <div className="summary-row">
          <strong>Top keywords:</strong> {summary.topKeywords.slice(0, 5).map((k) => k.word).join(", ")}
        </div>
      ) : null}

      {summary.topUsers?.length ? (
        <div className="summary-row">
          <strong>Top contributors:</strong> {summary.topUsers
            .slice(0, 3)
            .map((u) => `${u.username} (${u.comments})`)
            .join(", ")}
        </div>
      ) : null}
    </section>
  );
}
