const { Router } = require("express");
const {
  uploadVideo, getAllVideos, getVideoById, updateVideo, deleteVideo, toggleLikeVideo, getChannelVideos,
} = require("../controllers/video.controller");
const { verifyJWT, optionalAuth } = require("../middlewares/auth.middleware");
const { upload } = require("../middlewares/multer.middleware");

const router = Router();

router.get("/", getAllVideos);
router.get("/channel/:channelId", getChannelVideos);
router.get("/:videoId", optionalAuth, getVideoById);

router.post(
  "/",
  verifyJWT,
  upload.fields([{ name: "videoFile", maxCount: 1 }, { name: "thumbnail", maxCount: 1 }]),
  uploadVideo
);
router.patch(
  "/:videoId",
  verifyJWT,
  upload.fields([{ name: "thumbnail", maxCount: 1 }]),
  updateVideo
);
router.delete("/:videoId", verifyJWT, deleteVideo);
router.post("/:videoId/like", verifyJWT, toggleLikeVideo);

module.exports = router;
