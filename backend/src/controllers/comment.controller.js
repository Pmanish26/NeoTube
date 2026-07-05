const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { ApiResponse } = require("../utils/ApiResponse");
const Comment = require("../models/Comment.model");
const Video = require("../models/Video.model");
const { getIO } = require("../sockets");

const addComment = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { content, parentComment } = req.body;
  if (!content?.trim()) throw new ApiError(400, "Comment content is required");

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  const comment = await Comment.create({
    content,
    video: videoId,
    owner: req.user._id,
    parentComment: parentComment || null,
  });

  const populated = await comment.populate("owner", "username avatar");

  // Real-time comment broadcast to everyone currently watching this video
  getIO().to(`video:${videoId}`).emit("new-comment", populated);

  return res.status(201).json(new ApiResponse(201, populated, "Comment added"));
});

const getVideoComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const comments = await Comment.find({ video: videoId, parentComment: null })
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate("owner", "username avatar");

  return res.status(200).json(new ApiResponse(200, comments, "Comments fetched"));
});

const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");
  if (comment.owner.toString() !== req.user._id.toString()) throw new ApiError(403, "Not authorized");

  await comment.deleteOne();
  return res.status(200).json(new ApiResponse(200, {}, "Comment deleted"));
});

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");

  const uid = req.user._id;
  const liked = comment.likes.some((id) => id.toString() === uid.toString());
  comment.likes = liked
    ? comment.likes.filter((id) => id.toString() !== uid.toString())
    : [...comment.likes, uid];

  await comment.save();
  return res.status(200).json(new ApiResponse(200, { liked: !liked, likeCount: comment.likes.length }, "Toggled"));
});

module.exports = { addComment, getVideoComments, deleteComment, toggleCommentLike };
