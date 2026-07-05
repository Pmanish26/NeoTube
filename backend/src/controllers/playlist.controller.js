const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { ApiResponse } = require("../utils/ApiResponse");
const Playlist = require("../models/Playlist.model");

const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description, isPrivate } = req.body;
  if (!name?.trim()) throw new ApiError(400, "Playlist name is required");

  const playlist = await Playlist.create({ name, description, isPrivate, owner: req.user._id, videos: [] });
  return res.status(201).json(new ApiResponse(201, playlist, "Playlist created"));
});

const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const playlists = await Playlist.find({ owner: userId }).populate("videos", "title thumbnail duration views");
  return res.status(200).json(new ApiResponse(200, playlists, "Playlists fetched"));
});

const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const playlist = await Playlist.findById(playlistId)
    .populate("videos")
    .populate("owner", "username avatar");
  if (!playlist) throw new ApiError(404, "Playlist not found");
  return res.status(200).json(new ApiResponse(200, playlist, "Playlist fetched"));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;
  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");
  if (playlist.owner.toString() !== req.user._id.toString()) throw new ApiError(403, "Not authorized");

  if (!playlist.videos.some((v) => v.toString() === videoId)) {
    playlist.videos.push(videoId);
    await playlist.save();
  }
  return res.status(200).json(new ApiResponse(200, playlist, "Video added to playlist"));
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;
  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");
  if (playlist.owner.toString() !== req.user._id.toString()) throw new ApiError(403, "Not authorized");

  playlist.videos = playlist.videos.filter((v) => v.toString() !== videoId);
  await playlist.save();
  return res.status(200).json(new ApiResponse(200, playlist, "Video removed from playlist"));
});

const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");
  if (playlist.owner.toString() !== req.user._id.toString()) throw new ApiError(403, "Not authorized");

  await playlist.deleteOne();
  return res.status(200).json(new ApiResponse(200, {}, "Playlist deleted"));
});

module.exports = {
  createPlaylist, getUserPlaylists, getPlaylistById, addVideoToPlaylist, removeVideoFromPlaylist, deletePlaylist,
};
