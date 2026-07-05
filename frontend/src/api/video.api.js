import { api } from "./axios";

export const getVideosApi = (params = {}) => api.get("/videos", { params }).then((r) => r.data.data);

export const getVideoByIdApi = (videoId) => api.get(`/videos/${videoId}`).then((r) => r.data.data);

export const uploadVideoApi = (formData, onProgress) =>
  api
    .post("/videos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) onProgress(Math.round((evt.loaded * 100) / evt.total));
      },
    })
    .then((r) => r.data.data);

export const toggleLikeApi = (videoId) => api.post(`/videos/${videoId}/like`).then((r) => r.data.data);

export const getChannelVideosApi = (channelId) =>
  api.get(`/videos/channel/${channelId}`).then((r) => r.data.data);

export const deleteVideoApi = (videoId) => api.delete(`/videos/${videoId}`).then((r) => r.data.data);
