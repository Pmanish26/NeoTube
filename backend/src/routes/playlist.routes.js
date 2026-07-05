const { Router } = require("express");
const {
  createPlaylist, getUserPlaylists, getPlaylistById, addVideoToPlaylist, removeVideoFromPlaylist, deletePlaylist,
} = require("../controllers/playlist.controller");
const { verifyJWT } = require("../middlewares/auth.middleware");

const router = Router();

router.post("/", verifyJWT, createPlaylist);
router.get("/user/:userId", getUserPlaylists);
router.get("/:playlistId", getPlaylistById);
router.patch("/:playlistId/add/:videoId", verifyJWT, addVideoToPlaylist);
router.patch("/:playlistId/remove/:videoId", verifyJWT, removeVideoFromPlaylist);
router.delete("/:playlistId", verifyJWT, deletePlaylist);

module.exports = router;
