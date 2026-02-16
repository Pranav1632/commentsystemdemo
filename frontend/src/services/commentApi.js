import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/comments",
});

export const fetchComments = (locationId, viewerId) =>
  API.get(`/${locationId}`, {
    params: viewerId ? { viewerId } : {},
  });

export const postComment = (data) =>
  API.post("/", data);

export const upvoteComment = (id, data) =>
  API.patch(`/${id}/upvote`, data);

export const fetchCommentSummary = (locationId) =>
  API.get(`/summary/${locationId}`);
