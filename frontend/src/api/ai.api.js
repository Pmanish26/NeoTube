import { api } from "./axios";

export const semanticSearchApi = (q) => api.get("/ai/search", { params: { q } }).then((r) => r.data.data);

export const getRecommendationsApi = () => api.get("/ai/recommendations").then((r) => r.data.data);

export const getVideoSummaryApi = (videoId) => api.get(`/ai/summary/${videoId}`).then((r) => r.data.data);
