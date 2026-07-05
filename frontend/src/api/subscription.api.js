import { api } from "./axios";

export const toggleSubscriptionApi = (channelId) => api.post(`/subscriptions/${channelId}`).then((r) => r.data.data);

export const getSubscribedChannelsApi = () => api.get("/subscriptions/me/channels").then((r) => r.data.data);
