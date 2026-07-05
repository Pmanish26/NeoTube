const { ApiError } = require("../utils/ApiError");
const { asyncHandler } = require("../utils/asyncHandler");
const { verifyAccessToken } = require("../utils/jwt");
const User = require("../models/User.model");

const verifyJWT = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");

  if (!token) throw new ApiError(401, "Unauthorized request - no token provided");

  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded._id).select("-password -refreshToken");
    if (!user) throw new ApiError(401, "Invalid access token - user not found");
    req.user = user;
    next();
  } catch (err) {
    throw new ApiError(401, "Invalid or expired access token");
  }
});

// Attaches user if token present, but does not fail the request if absent (for public routes with optional personalization)
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return next();
  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded._id).select("-password -refreshToken");
    if (user) req.user = user;
  } catch {
    // ignore invalid token for optional auth
  }
  next();
});

module.exports = { verifyJWT, optionalAuth };
