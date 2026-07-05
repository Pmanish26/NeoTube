const { Router } = require("express");
const {
  registerUser, loginUser, googleAuth, refreshAccessToken, logoutUser, getCurrentUser,
} = require("../controllers/auth.controller");
const { verifyJWT } = require("../middlewares/auth.middleware");
const { authLimiter } = require("../middlewares/rateLimiter");

const router = Router();

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);
router.post("/google", authLimiter, googleAuth);
router.post("/refresh-token", refreshAccessToken);
router.post("/logout", verifyJWT, logoutUser);
router.get("/me", verifyJWT, getCurrentUser);

module.exports = router;
