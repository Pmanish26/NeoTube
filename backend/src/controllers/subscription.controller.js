const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { ApiResponse } = require("../utils/ApiResponse");
const User = require("../models/User.model");
const Notification = require("../models/Notification.model");
const { getIO } = require("../sockets");

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  if (channelId === req.user._id.toString()) throw new ApiError(400, "Cannot subscribe to yourself");

  const channel = await User.findById(channelId);
  if (!channel) throw new ApiError(404, "Channel not found");

  const uid = req.user._id;
  const isSubscribed = channel.subscribers.some((id) => id.toString() === uid.toString());

  if (isSubscribed) {
    channel.subscribers = channel.subscribers.filter((id) => id.toString() !== uid.toString());
    await User.findByIdAndUpdate(uid, { $pull: { subscribedChannels: channelId } });
  } else {
    channel.subscribers.push(uid);
    await User.findByIdAndUpdate(uid, { $addToSet: { subscribedChannels: channelId } });

    const notification = await Notification.create({
      recipient: channelId,
      sender: uid,
      type: "subscribe",
      message: `${req.user.username} subscribed to your channel`,
    });
    getIO().to(`user:${channelId}`).emit("notification", notification);
  }

  await channel.save();

  return res.status(200).json(
    new ApiResponse(200, { subscribed: !isSubscribed, subscriberCount: channel.subscribers.length }, "Toggled subscription")
  );
});

const getChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const channel = await User.findById(channelId).populate("subscribers", "username avatar fullName");
  if (!channel) throw new ApiError(404, "Channel not found");
  return res.status(200).json(new ApiResponse(200, channel.subscribers, "Subscribers fetched"));
});

const getSubscribedChannels = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("subscribedChannels", "username avatar fullName");
  return res.status(200).json(new ApiResponse(200, user?.subscribedChannels, "Subscribed channels fetched"));
});

module.exports = { toggleSubscription, getChannelSubscribers, getSubscribedChannels };
