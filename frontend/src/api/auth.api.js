import { api } from "./axios";

export const registerApi = (data) => api.post("/auth/register", data).then((r) => r.data.data);

export const loginApi = (data) => api.post("/auth/login", data).then((r) => r.data.data);

export const googleAuthApi = (credential) =>
  api.post("/auth/google", { credential }).then((r) => r.data.data);

export const logoutApi = () => api.post("/auth/logout").then((r) => r.data.data);

export const getMeApi = () => api.get("/auth/me").then((r) => r.data.data);
