const mongoose = require("mongoose");
const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { ApiResponse } = require("../utils/ApiResponse");
const Video = require("../models/Video.model");
const WatchHistory = require("../models/WatchHistory.model");
const User = require("../models/User.model");
const { uploadToCloudinary, deleteFromCloudinary } = require("../services/cloudinary.service");
const { generateVideoSummary, generateEmbedding } = require("../services/gemini.service");
const { getIO } = require("../sockets");

const uploadVideo = asyncHandler(async (req, res) => {
  const { title, description, category } = req.body;
  const files = req.files;

  if (!title || !files?.videoFile?.[0] || !files?.thumbnail?.[0]) {
    throw new ApiError(400, "Title, video file and thumbnail are required");
  }

  const videoUpload = await uploadToCloudinary(files.videoFile[0].path, "video");
  const thumbUpload = await uploadToCloudinary(files.thumbnail[0].path, "image");

  // AI: generate summary + tags right away so it's ready when the video is first viewed
  let aiSummary = "";
  let tags = [];
  try {
    const ai = await generateVideoSummary(title, description || "");
    aiSummary = ai.summary;
    tags = ai.tags;
  } catch (e) {
    console.warn("Gemini summary generation failed, continuing without it:", e);
  }

  let embedding;
  try {
    embedding = await generateEmbedding(`${title}. ${description || ""}. Tags: ${tags.join(", ")}`);
  } catch (e) {
    console.warn("Gemini embedding generation failed:", e);
  }

  const video = await Video.create({
    title,
    description,
    category,
    videoFile: videoUpload.secure_url,
    videoPublicId: videoUpload.public_id,
    thumbnail: thumbUpload.secure_url,
    duration: videoUpload.duration || 0,
    owner: req.user._id,
    tags,
    aiSummary,
    embedding,
  });

  // Real-time: notify subscribers instantly via Socket.IO
  const owner = await User.findById(req.user._id).select("subscribers username avatar");
  if (owner?.subscribers?.length) {
    getIO().to(owner.subscribers.map((id) => `user:${id}`)).emit("new-video", {
      videoId: video._id,
      title: video.title,
      thumbnail: video.thumbnail,
      channel: owner.username,
    });
  }

  return res.status(201).json(new ApiResponse(201, video, "Video uploaded successfully"));
});

const getAllVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, category, sortBy = "createdAt", sortType = "desc" } = req.query;

  const filter = { isPublished: true };
  if (category) filter.category = category;

  const videos = await Video.find(filter)
    .sort({ [sortBy]: sortType === "asc" ? 1 : -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate("owner", "username fullName avatar")
    .select("-embedding");

  const total = await Video.countDocuments(filter);

  return res.status(200).json(
    new ApiResponse(200, { videos, total, page: Number(page), pages: Math.ceil(total / Number(limit)) }, "Videos fetched")
  );
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!mongoose.isValidObjectId(videoId)) throw new ApiError(400, "Invalid video id");

  const video = await Video.findByIdAndUpdate(
    videoId,
    { $inc: { views: 1 } },
    { new: true }
  ).populate("owner", "username fullName avatar subscribers").select("-embedding");

  if (!video) throw new ApiError(404, "Video not found");

  if (req.user) {
    await WatchHistory.findOneAndUpdate(
      { user: req.user._id, video: videoId },
      { watchedAt: new Date() },
      { upsert: true }
    );
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { watchHistory: videoId } });
  }

  // Attach computed subscription fields for the current viewer
  const videoObj = video.toObject();
  videoObj.owner.subscriberCount = video.owner.subscribers.length;
  videoObj.owner.isSubscribed = req.user
    ? video.owner.subscribers.some((id) => id.toString() === req.user._id.toString())
    : false;

  return res.status(200).json(new ApiResponse(200, videoObj, "Video fetched"));
});

const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");
  if (video.owner.toString() !== req.user._id.toString()) throw new ApiError(403, "Not authorized");

  const { title, description, category } = req.body;
  if (title) video.title = title;
  if (description !== undefined) video.description = description;
  if (category) video.category = category;

  const files = req.files;
  if (files?.thumbnail?.[0]) {
    const thumbUpload = await uploadToCloudinary(files.thumbnail[0].path, "image");
    video.thumbnail = thumbUpload.secure_url;
  }

  await video.save();
  return res.status(200).json(new ApiResponse(200, video, "Video updated"));
});

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");
  if (video.owner.toString() !== req.user._id.toString()) throw new ApiError(403, "Not authorized");

  await deleteFromCloudinary(video.videoPublicId, "video");
  await video.deleteOne();

  return res.status(200).json(new ApiResponse(200, {}, "Video deleted"));
});

const toggleLikeVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  const uid = req.user._id;
  const liked = video.likes.some((id) => id.toString() === uid.toString());

  if (liked) {
    video.likes = video.likes.filter((id) => id.toString() !== uid.toString());
  } else {
    video.likes.push(uid);
    video.dislikes = video.dislikes.filter((id) => id.toString() !== uid.toString());
  }
  await video.save();

  return res.status(200).json(new ApiResponse(200, { liked: !liked, likeCount: video.likes.length }, "Toggled like"));
});

const getChannelVideos = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const videos = await Video.find({ owner: channelId, isPublished: true })
    .sort({ createdAt: -1 })
    .populate("owner", "username fullName avatar")
    .select("-embedding");
  return res.status(200).json(new ApiResponse(200, videos, "Channel videos fetched"));
});

module.exports = {
  uploadVideo, getAllVideos, getVideoById, updateVideo, deleteVideo, toggleLikeVideo, getChannelVideos,
};
