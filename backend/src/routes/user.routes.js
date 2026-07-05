const { Router } = require("express");
const {
  getChannelProfile, updateAccountDetails, updateAvatar, updateCoverImage, getWatchHistory, clearWatchHistory,
} = require("../controllers/user.controller");
const { verifyJWT, optionalAuth } = require("../middlewares/auth.middleware");
const { upload } = require("../middlewares/multer.middleware");

const router = Router();

router.get("/channel/:username", optionalAuth, getChannelProfile);
router.patch("/update-account", verifyJWT, updateAccountDetails);
router.patch("/avatar", verifyJWT, upload.single("avatar"), updateAvatar);
router.patch("/cover-image", verifyJWT, upload.single("coverImage"), updateCoverImage);
router.get("/history", verifyJWT, getWatchHistory);
router.delete("/history", verifyJWT, clearWatchHistory);

module.exports = router;
