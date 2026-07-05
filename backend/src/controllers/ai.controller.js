const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { ApiResponse } = require("../utils/ApiResponse");
const Video = require("../models/Video.model");
const WatchHistory = require("../models/WatchHistory.model");
const {
  generateEmbedding,
  cosineSimilarity,
  generatePersonalizedRecommendations,
} = require("../services/gemini.service");

/**
 * Semantic search: embeds the user's natural-language query with Gemini and ranks
 * videos by cosine similarity against each video's stored embedding, so a query like
 * "beginner friendly cooking with few ingredients" matches relevant videos even if
 * those exact words never appear in the title/description.
 */
const semanticSearch = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || typeof q !== "string") throw new ApiError(400, "Query parameter 'q' is required");

  const queryEmbedding = await generateEmbedding(q);

  const videos = await Video.find({ isPublished: true, embedding: { $exists: true } })
    .select("title description thumbnail owner views duration embedding createdAt")
    .populate("owner", "username avatar")
    .limit(300); // cap candidate pool for latency; fine for a portfolio-scale dataset

  const ranked = videos
    .map((v) => ({
      video: v,
      score: cosineSimilarity(queryEmbedding, v.embedding || []),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map(({ video, score }) => {
      const obj = video.toObject();
      delete obj.embedding;
      return { ...obj, relevanceScore: Number(score.toFixed(3)) };
    });

  return res.status(200).json(new ApiResponse(200, ranked, "Semantic search results"));
});

/**
 * Personalized "For You" feed: takes the viewer's recent watch history, shortlists
 * candidate videos, and asks Gemini to rank the ones best matching their taste.
 */
const getPersonalizedRecommendations = asyncHandler(async (req, res) => {
  const history = await WatchHistory.find({ user: req.user._id })
    .sort({ watchedAt: -1 })
    .limit(10)
    .populate("video", "title");

  const watchedTitles = history.map((h) => h.video?.title).filter(Boolean);
  const watchedIds = history.map((h) => h.video?._id?.toString());

  const candidates = await Video.find({ isPublished: true, _id: { $nin: watchedIds } })
    .sort({ views: -1, createdAt: -1 })
    .limit(40)
    .select("title tags thumbnail duration views owner")
    .populate("owner", "username avatar");

  if (candidates.length === 0) {
    return res.status(200).json(new ApiResponse(200, [], "No candidates available yet"));
  }

  let rankedIds;
  try {
    rankedIds = await generatePersonalizedRecommendations(
      watchedTitles,
      candidates.map((c) => ({ id: c._id.toString(), title: c.title, tags: c.tags }))
    );
  } catch (e) {
    console.warn("Gemini recommendation ranking failed, falling back to popularity:", e);
    rankedIds = candidates.map((c) => c._id.toString());
  }

  const byId = new Map(candidates.map((c) => [c._id.toString(), c]));
  const ranked = rankedIds.map((id) => byId.get(id)).filter(Boolean);

  return res.status(200).json(new ApiResponse(200, ranked, "Personalized recommendations"));
});

const getVideoSummary = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const video = await Video.findById(videoId).select("title aiSummary tags");
  if (!video) throw new ApiError(404, "Video not found");
  return res.status(200).json(new ApiResponse(200, { summary: video.aiSummary, tags: video.tags }, "AI summary fetched"));
});

module.exports = { semanticSearch, getPersonalizedRecommendations, getVideoSummary };
