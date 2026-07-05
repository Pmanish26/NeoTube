const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { ApiResponse } = require("../utils/ApiResponse");
const User = require("../models/User.model");
const WatchHistory = require("../models/WatchHistory.model");
const { uploadToCloudinary } = require("../services/cloudinary.service");

const getChannelProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;
  const channel = await User.findOne({ username: username.toLowerCase() }).select(
    "-password -refreshToken -watchHistory"
  );
  if (!channel) throw new ApiError(404, "Channel not found");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...channel.toObject(),
        subscriberCount: channel.subscribers.length,
        isSubscribed: req.user ? channel.subscribers.some((id) => id.toString() === req.user._id.toString()) : false,
      },
      "Channel profile fetched"
    )
  );
});

const updateAccountDetails = asyncHandler(async (req, res) => {
  const { fullName, bio } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { fullName, bio } },
    { new: true }
  ).select("-password -refreshToken");
  return res.status(200).json(new ApiResponse(200, user, "Account updated"));
});

const updateAvatar = asyncHandler(async (req, res) => {
  const file = req.file;
  if (!file) throw new ApiError(400, "Avatar file is required");
  const uploaded = await uploadToCloudinary(file.path, "image");

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { avatar: uploaded.secure_url } },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, user, "Avatar updated"));
});

const updateCoverImage = asyncHandler(async (req, res) => {
  const file = req.file;
  if (!file) throw new ApiError(400, "Cover image is required");
  const uploaded = await uploadToCloudinary(file.path, "image");

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { coverImage: uploaded.secure_url } },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, user, "Cover image updated"));
});

const getWatchHistory = asyncHandler(async (req, res) => {
  const history = await WatchHistory.find({ user: req.user._id })
    .sort({ watchedAt: -1 })
    .populate({ path: "video", populate: { path: "owner", select: "username avatar" } });
  return res.status(200).json(new ApiResponse(200, history, "Watch history fetched"));
});

const clearWatchHistory = asyncHandler(async (req, res) => {
  await WatchHistory.deleteMany({ user: req.user._id });
  await User.findByIdAndUpdate(req.user._id, { $set: { watchHistory: [] } });
  return res.status(200).json(new ApiResponse(200, {}, "Watch history cleared"));
});

module.exports = {
  getChannelProfile, updateAccountDetails, updateAvatar, updateCoverImage, getWatchHistory, clearWatchHistory,
};
