import { api } from "./axios";

export const getCommentsApi = (videoId) => api.get(`/comments/${videoId}`).then((r) => r.data.data);

export const addCommentApi = (videoId, content) =>
  api.post(`/comments/${videoId}`, { content }).then((r) => r.data.data);

export const deleteCommentApi = (commentId) => api.delete(`/comments/${commentId}`).then((r) => r.data.data);
