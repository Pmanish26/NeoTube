import { api } from "./axios";

export const createPlaylistApi = (data) => api.post("/playlists", data).then((r) => r.data.data);

export const getUserPlaylistsApi = (userId) => api.get(`/playlists/user/${userId}`).then((r) => r.data.data);

export const addVideoToPlaylistApi = (playlistId, videoId) =>
  api.patch(`/playlists/${playlistId}/add/${videoId}`).then((r) => r.data.data);
