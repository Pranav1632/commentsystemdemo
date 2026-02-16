const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "from",
  "has",
  "have",
  "he",
  "i",
  "in",
  "is",
  "it",
  "its",
  "just",
  "me",
  "my",
  "of",
  "on",
  "or",
  "our",
  "she",
  "so",
  "that",
  "the",
  "their",
  "them",
  "there",
  "they",
  "this",
  "to",
  "us",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "who",
  "with",
  "you",
  "your",
]);

const POSITIVE_WORDS = new Set([
  "awesome",
  "beautiful",
  "best",
  "clean",
  "excellent",
  "good",
  "great",
  "love",
  "nice",
  "perfect",
  "safe",
]);

const NEGATIVE_WORDS = new Set([
  "awful",
  "bad",
  "crowded",
  "dirty",
  "hate",
  "poor",
  "slow",
  "terrible",
  "unsafe",
  "worst",
]);

const tokenize = (value) =>
  (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const buildTopKeywords = (comments) => {
  const frequency = new Map();

  comments.forEach((comment) => {
    tokenize(comment.text).forEach((word) => {
      if (word.length < 3 || STOP_WORDS.has(word)) return;
      frequency.set(word, (frequency.get(word) || 0) + 1);
    });
  });

  return [...frequency.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word, count }));
};

const buildTopUsers = (comments) => {
  const byUser = new Map();

  comments.forEach((comment) => {
    const username = comment.user?.username || "Unknown";

    if (!byUser.has(username)) {
      byUser.set(username, { username, comments: 0, upvotesReceived: 0 });
    }

    const userStats = byUser.get(username);
    userStats.comments += 1;
    userStats.upvotesReceived += comment.upvotes || 0;
  });

  return [...byUser.values()]
    .sort((a, b) => {
      if (b.comments !== a.comments) return b.comments - a.comments;
      return b.upvotesReceived - a.upvotesReceived;
    })
    .slice(0, 5);
};

const buildSentiment = (comments) => {
  const result = { positive: 0, neutral: 0, negative: 0 };

  comments.forEach((comment) => {
    let pos = 0;
    let neg = 0;

    tokenize(comment.text).forEach((word) => {
      if (POSITIVE_WORDS.has(word)) pos += 1;
      if (NEGATIVE_WORDS.has(word)) neg += 1;
    });

    if (pos > neg) result.positive += 1;
    else if (neg > pos) result.negative += 1;
    else result.neutral += 1;
  });

  return result;
};

export const generateSummary = (comments) => {
  const totalComments = comments.length;
  const totalUpvotes = comments.reduce((sum, comment) => sum + (comment.upvotes || 0), 0);
  const uniqueUsers = new Set(
    comments
      .map((comment) => comment.user?._id?.toString())
      .filter(Boolean)
  ).size;
  const topKeywords = buildTopKeywords(comments);
  const topUsers = buildTopUsers(comments);
  const sentiment = buildSentiment(comments);
  const latestCommentAt =
    comments.length > 0
      ? comments.reduce(
          (latest, comment) => (comment.createdAt > latest ? comment.createdAt : latest),
          comments[0].createdAt
        )
      : null;

  if (totalComments === 0) {
    return {
      text: "No comments yet for this location.",
      totals: { comments: 0, upvotes: 0, uniqueUsers: 0 },
      topKeywords: [],
      topUsers: [],
      sentiment,
      latestCommentAt,
    };
  }

  const keywordLine =
    topKeywords.length > 0
      ? `Top topics: ${topKeywords
          .slice(0, 3)
          .map((item) => item.word)
          .join(", ")}.`
      : "Topics are still mixed.";

  return {
    text: `${totalComments} comments from ${uniqueUsers} users with ${totalUpvotes} upvotes. ${keywordLine}`,
    totals: { comments: totalComments, upvotes: totalUpvotes, uniqueUsers },
    topKeywords,
    topUsers,
    sentiment,
    latestCommentAt,
  };
};
