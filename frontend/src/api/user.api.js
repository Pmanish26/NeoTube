import { api } from "./axios";

export const getChannelProfileApi = (username) => api.get(`/users/channel/${username}`).then((r) => r.data.data);

export const getWatchHistoryApi = () => api.get("/users/history").then((r) => r.data.data);

export const clearWatchHistoryApi = () => api.delete("/users/history").then((r) => r.data.data);
