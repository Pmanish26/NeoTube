const { OAuth2Client } = require("google-auth-library");
const { asyncHandler } = require("../utils/asyncHandler");
const { ApiError } = require("../utils/ApiError");
const { ApiResponse } = require("../utils/ApiResponse");
const User = require("../models/User.model");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/jwt");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};

const issueTokens = async (user, res) => {
  const payload = { _id: user._id.toString(), email: user.email, username: user.username };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  res
    .cookie("accessToken", accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 })
    .cookie("refreshToken", refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

  return { accessToken, refreshToken };
};

const registerUser = asyncHandler(async (req, res) => {
  const { username, email, fullName, password } = req.body;
  if (![username, email, fullName, password].every(Boolean)) {
    throw new ApiError(400, "All fields are required");
  }

  const existing = await User.findOne({ $or: [{ username: username.toLowerCase() }, { email }] });
  if (existing) throw new ApiError(409, "Username or email already in use");

  const user = await User.create({
    username: username.toLowerCase(),
    email,
    fullName,
    password,
    authProvider: "local",
    avatar: `https://api.dicebear.com/9.x/identicon/svg?seed=${username}`,
  });

  const { accessToken, refreshToken } = await issueTokens(user, res);
  const safeUser = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(201)
    .json(new ApiResponse(201, { user: safeUser, accessToken, refreshToken }, "User registered successfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email }).select("+password +refreshToken");
  if (!user || user.authProvider !== "local") throw new ApiError(404, "Invalid credentials");

  const isValid = await user.isPasswordCorrect(password);
  if (!isValid) throw new ApiError(401, "Invalid credentials");

  const { accessToken, refreshToken } = await issueTokens(user, res);
  const safeUser = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, { user: safeUser, accessToken, refreshToken }, "Logged in successfully"));
});

// Google OAuth (One Tap / Sign-in with Google button) - client sends Google ID token
const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  if (!credential) throw new ApiError(400, "Google credential is required");

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.email) throw new ApiError(401, "Invalid Google token");

  let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email }] });

  if (!user) {
    const baseUsername = payload.email.split("@")[0].toLowerCase();
    user = await User.create({
      username: `${baseUsername}${Math.floor(Math.random() * 10000)}`,
      email: payload.email,
      fullName: payload.name || baseUsername,
      googleId: payload.sub,
      authProvider: "google",
      avatar: payload.picture || "",
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    user.authProvider = "google";
    await user.save({ validateBeforeSave: false });
  }

  const { accessToken, refreshToken } = await issueTokens(user, res);
  const safeUser = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, { user: safeUser, accessToken, refreshToken }, "Signed in with Google"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incoming = req.cookies?.refreshToken || req.body.refreshToken;
  if (!incoming) throw new ApiError(401, "Refresh token missing");

  const decoded = verifyRefreshToken(incoming);
  const user = await User.findById(decoded._id).select("+refreshToken");
  if (!user || user.refreshToken !== incoming) throw new ApiError(401, "Invalid or expired refresh token");

  const { accessToken, refreshToken } = await issueTokens(user, res);
  return res.status(200).json(new ApiResponse(200, { accessToken, refreshToken }, "Access token refreshed"));
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
  res.clearCookie("accessToken", cookieOptions).clearCookie("refreshToken", cookieOptions);
  return res.status(200).json(new ApiResponse(200, {}, "Logged out successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user, "Current user fetched"));
});

module.exports = {
  registerUser, loginUser, googleAuth, refreshAccessToken, logoutUser, getCurrentUser,
};
